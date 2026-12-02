import { describe, expect, it } from 'vitest'
import { pagesBaseFrom, prefixPublicUrls, prefixVueSfc, withSiteBase } from '../../src/shared/site-base'

describe('корень выкладки', () => {
  it('локально и на своём домене корень /', () => {
    expect(pagesBaseFrom(undefined)).toBe('/')
    expect(pagesBaseFrom('')).toBe('/')
    expect(pagesBaseFrom('/')).toBe('/')
  })

  it('папка GitHub Pages получает закрывающий слэш', () => {
    expect(pagesBaseFrom('/0err')).toBe('/0err/')
    expect(pagesBaseFrom('/0err/')).toBe('/0err/')
    expect(pagesBaseFrom('/0err//')).toBe('/0err/')
  })

  it('префикс ставится один раз', () => {
    expect(withSiteBase('/fonts/a.woff2', '/0err/')).toBe('/0err/fonts/a.woff2')
    expect(withSiteBase('/0err/fonts/a.woff2', '/0err/')).toBe('/0err/fonts/a.woff2')
    expect(withSiteBase('/checkup/overview', '/')).toBe('/checkup/overview')
    expect(withSiteBase('https://runscale.ru/brew', '/0err/')).toBe('https://runscale.ru/brew')
  })

  it('в шаблоне префикс у href и src, путь роутера не трогает', () => {
    const source = `<template>
  <a href="/checkup/overview">Чекап</a>
  <img src="/sim-ban.svg" />
  <RouterLink to="/apply">Начать</RouterLink>
</template>
<script setup>
const here = route.path.startsWith('/checkup')
window.location.href = '/apply'
</script>
<style>
@font-face { src: url('/fonts/a.woff2'); }
</style>`
    const next = prefixVueSfc(source, '/0err/')
    expect(next).toContain('href="/0err/checkup/overview"')
    expect(next).toContain('src="/sim-ban.svg"')
    expect(next).toContain('to="/apply"')
    expect(next).toContain("startsWith('/checkup')")
    expect(next).toContain("window.location.href = '/0err/apply'")
    expect(next).toContain("url('/fonts/a.woff2')")
    expect(prefixVueSfc(next, '/0err/')).toBe(next)
  })

  it('в сборке префикс получают только файлы public', () => {
    const code = 'src:"/sim-ban.svg"; to:"/checkup/overview"; url(\'/fonts/a.woff2\')'
    const next = prefixPublicUrls(code, '/0err/', ['sim-ban.svg', 'fonts/a.woff2', 'sw.js'])
    expect(next).toContain('"/0err/sim-ban.svg"')
    expect(next).toContain("'/0err/fonts/a.woff2'")
    expect(next).toContain('"/checkup/overview"')
    expect(prefixPublicUrls(next, '/0err/', ['sim-ban.svg', 'fonts/a.woff2'])).toBe(next)
  })

})
