<script setup lang="ts">
import { EChartsOption, init, type ECharts } from 'echarts'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import debounce from '#utils/debounce'

const props = defineProps<{
  options: EChartsOption
  events?: {
    click: (params: any) => void
  }
  error?: string
  class?: string
}>()

let chart: ECharts
const chartDiv = ref<HTMLDivElement>()

const chartClass = computed(() => {
  const defaults =
    'h-full w-full min-w-[300px] md:min-w-[400px] min-h-[300px] px-4 py-2'
  return props.class || defaults
})

onMounted(() => {
  if (!chartDiv.value) return

  chart = init(chartDiv.value, 'light', { renderer: 'svg' })
  chart.setOption({ ...props.options }, true)

  if (props.events?.click) {
    chart.on('click', props.events.click)
  }

  const resizeDebounce = debounce(() => {
    if (chart.isDisposed()) return
    chart.resize({
      animation: {
        duration: 300,
      },
    })
  }, 250)

  const resizeObserver = new ResizeObserver(resizeDebounce)
  const observeTimer = setTimeout(() => {
    if (chartDiv.value) resizeObserver.observe(chartDiv.value)
  }, 500)
  onBeforeUnmount(() => {
    clearTimeout(observeTimer)
    resizeObserver.disconnect()
    resizeDebounce.cancel()
    chart.dispose()
  })
})

watch(
  () => props.options,
  (newOptions) => {
    if (chart) {
      chart.setOption(newOptions, true)
    }
  },
  { deep: true },
)
</script>

<template>
  <div ref="chartDiv" v-show="!error" dir="ltr" :class="chartClass"></div>
  <div
    v-show="error"
    class="flex h-full w-full items-center justify-center text-center text-ink-red-5"
  >
    Error: {{ error }}
  </div>
</template>
