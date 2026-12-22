import { reactive } from 'vue'
import debounce from '../utils/debounce'
import { request } from '../utils/request'
import { getLocal, saveLocal } from './local'
import { getConfig } from '../utils/config'

let cached = {}

export function createResource(options, vm) {
  let cacheKey = null
  if (options.cache) {
    cacheKey = getCacheKey(options.cache)
    let cachedResource = cached[cacheKey]

    if (cachedResource) {
      if (cachedResource.auto) {
        cachedResource.reload()
      }
      return cachedResource
    }
  }

  if (typeof options == 'string') {
    options = {
      url: options,
      auto: true,
    }
  }

  let fetchFunction = options.debounce
    ? debounce(fetch, options.debounce)
    : fetch

  let controller = new AbortController()
  let lastCallId = 0
  let lastAnsweredId = 0

  let out = reactive({
    method: options.method,
    url: options.url,
    data: options.initialData || null,
    previousData: null,
    loading: false,
    fetched: false,
    error: null,
    promise: null,
    auto: options.auto,
    params: null,
    fetch: fetchFunction,
    reload: fetchFunction,
    submit: fetchFunction,
    abort: () => controller.abort(),
    reset,
    update,
    setData,
  })

  async function fetch(params, tempOptions = {}) {
    let callId = ++lastCallId
    let resourceFetcher =
      options.resourceFetcher || getConfig('resourceFetcher') || request

    if (params instanceof Event) {
      params = null
    }
    params = params || out.params
    if (options.makeParams) {
      params = options.makeParams.call(vm, params)
    }
    out.params = params
    out.previousData = out.data ? JSON.parse(JSON.stringify(out.data)) : null
    out.loading = true
    out.error = null

    if (options.onFetch) {
      options.onFetch.call(vm, out.params)
    }

    let beforeSubmitFunctions = [options.beforeSubmit, tempOptions.beforeSubmit]
    for (let fn of beforeSubmitFunctions) {
      if (fn) {
        fn.call(vm, out.params)
      }
    }

    let validateFunction = tempOptions.validate || options.validate
    let errorFunctions = [options.onError, tempOptions.onError]
    let successFunctions = [options.onSuccess, tempOptions.onSuccess]
    let dataFunctions = [options.onData, tempOptions.onData]

    if (validateFunction) {
      let invalidMessage
      try {
        invalidMessage = await validateFunction.call(vm, out.params)
        if (invalidMessage && typeof invalidMessage == 'string') {
          throw new Error(invalidMessage)
        }
      } catch (error) {
        handleError(error, errorFunctions, callId < lastAnsweredId)
        return
      }
    }

    // fresh controller per fetch; a signal stays aborted forever once used
    controller = new AbortController()
    options.signal = controller.signal
    // True when a newer call was answered first. This late answer still runs its
    // callbacks and settles its promise, but it leaves the shared state alone.
    let isLate = false
    let result

    try {
      out.promise = resourceFetcher({
        ...options,
        onError: undefined,
        params: params || options.params,
      })
      let data = await out.promise
      isLate = callId < lastAnsweredId
      if (!isLate) {
        lastAnsweredId = callId
        saveLocal(cacheKey, data)
      }
      result = transform(data)
      if (!isLate) {
        out.data = result
        out.fetched = true
      }
      // internal: tells createListResource which call this answer belongs to
      options._onAnswer?.(params, callId)
      for (let fn of successFunctions) {
        if (fn) {
          fn.call(vm, data)
        }
      }
      for (let fn of dataFunctions) {
        if (fn) {
          fn.call(vm, data)
        }
      }
    } catch (error) {
      // a deliberate abort() isn't a resource error; just stop quietly
      if (error?.name !== 'AbortError') {
        isLate = callId < lastAnsweredId
        if (!isLate) lastAnsweredId = callId
        options._onAnswer?.(params, callId)
        handleError(error, errorFunctions, isLate)
      }
    }
    out.loading = false
    return isLate ? result : out.data
  }

  function update({ method, url, params, auto }) {
    if (method && method !== options.method) {
      out.method = method
    }
    if (url && url !== options.url) {
      out.url = url
    }
    if (params && params !== options.params) {
      out.params = params
    }
    if (auto !== undefined && auto !== out.auto) {
      out.auto = auto
    }
  }

  function reset() {
    out.data = options.initialData || null
    out.previousData = null
    out.loading = false
    out.fetched = false
    out.error = null
    out.params = null
    out.auto = options.auto
  }

  function handleError(error, errorFunctions, isLate = false) {
    out.loading = false
    if (!isLate) {
      if (out.previousData) {
        out.data = out.previousData
      }
      out.error = error
    }
    for (let fn of errorFunctions) {
      if (fn) {
        fn.call(vm, error)
      }
    }
    // if no error handler is defined, use fallbackErrorHandler
    if (errorFunctions.every((fn) => fn == null)) {
      let errorHandler = getConfig('fallbackErrorHandler')
      if (errorHandler) {
        try {
          errorHandler(error)
        } catch (error) {
          // who handles the error handler?
          console.warn('Error in fallbackErrorHandler', error)
        }
      }
    }
    throw error
  }

  // usage:
  // setData(newData) or
  // setData(data => data.filter(d => !d.deleted))
  function setData(data) {
    if (typeof data === 'function') {
      data = data.call(vm, out.data)
    }
    out.data = transform(data)
  }

  function transform(data) {
    if (options.transform) {
      let returnValue = options.transform.call(vm, data)
      if (returnValue != null) {
        return returnValue
      }
    }
    return data
  }

  if (cacheKey && !cached[cacheKey]) {
    cached[cacheKey] = out
    // offline
    getLocal(cacheKey).then((data) => {
      if ((out.loading || !out.fetched) && data) {
        setData(data)
        options.onData?.call(vm, data)
      }
    })
  }

  if (options.auto) {
    out.fetch()
  }

  return out
}

export function getCacheKey(cacheKey) {
  if (!cacheKey) {
    return null
  }
  if (typeof cacheKey === 'string') {
    cacheKey = [cacheKey]
  }
  return JSON.stringify(cacheKey)
}

export function getCachedResource(cacheKey) {
  cacheKey = getCacheKey(cacheKey)
  return cached[cacheKey] || null
}
