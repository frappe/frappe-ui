import { afterEach, describe, expect, it } from 'vitest'
import { dayjs } from './dayjs'
import { dayjsLocaleName, setDayjsLocale } from './dayjsLocale'

afterEach(() => {
  dayjs.locale('en')
})

describe('dayjsLocaleName', () => {
  it('maps Frappe language codes to dayjs locale names', () => {
    expect(dayjsLocaleName('hu')).toBe('hu')
    expect(dayjsLocaleName('pt-BR')).toBe('pt-br')
    expect(dayjsLocaleName('zh_TW')).toBe('zh-tw')
  })

  it('falls back to the base language, then to English', () => {
    expect(dayjsLocaleName('es-AR')).toBe('es')
    expect(dayjsLocaleName('en-US')).toBe('en')
    expect(dayjsLocaleName('xx')).toBe('en')
    expect(dayjsLocaleName('constructor')).toBe('en')
    expect(dayjsLocaleName(undefined)).toBe('en')
  })
})

describe('setDayjsLocale', () => {
  it('formats dates and relative times in the user language', async () => {
    expect(await setDayjsLocale('hu')).toBe('hu')
    const date = dayjs('2026-12-23T14:30:00')
    expect(date.format('MMMM D, dddd')).toBe('december 23, szerda')
    expect(date.from(date.add(17, 'minute'))).toBe('17 perce')
  })

  it('goes back to English for English or an unknown code', async () => {
    await setDayjsLocale('de')
    expect(await setDayjsLocale('en-US')).toBe('en')
    expect(dayjs('2026-12-23').format('MMMM')).toBe('December')
  })
})
