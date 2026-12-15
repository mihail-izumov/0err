export function pagesBaseFrom(raw: string | undefined): string {
  const value = (raw ?? '/').trim()
  if (value === '' || value === '/') return '/'
  const withSlash = value.startsWith('/') ? value : `/${value}`
  const collapsed = withSlash.replace(/\/{2,}/g, '/')
  return collapsed.endsWith('/') ? collapsed : `${collapsed}/`
}

export function siteRoot(base: string): string {
  if (!base || base === '/') return ''
  const trimmed = base.replace(/\/+$/, '')
  if (!trimmed || trimmed === '/') return ''
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

export function withSiteBase(path: string, base = '/'): string {
  const root = siteRoot(base)
  if (!root) return path
  if (!path.startsWith('/') || path.startsWith('//')) return path
  if (path === root || path.startsWith(`${root}/`)) return path
  return `${root}${path}`
}

export function prefixRootAttributes(code: string, base: string): string {
  if (!siteRoot(base)) return code
  return code.replace(
    /(\shref=)(['"])(\/(?!\/)[^'"]*)\2/g,
    (full, attr: string, quote: string, path: string) => {
      const next = withSiteBase(path, base)
      return next === path ? full : `${attr}${quote}${next}${quote}`
    },
  )
}

const PUBLIC_ASSET = /\.(?:woff2|svg|png|jpe?g|webp|gif|ico|mp4|webm|m4v)$/i

export function prefixPublicUrls(code: string, base: string, files: readonly string[]): string {
  if (!siteRoot(base)) return code
  const paths = files
    .filter((file) => PUBLIC_ASSET.test(file))
    .map((file) => `/${file}`)
    .sort((a, b) => b.length - a.length)
  let next = code
  for (const path of paths) {
    const prefixed = withSiteBase(path, base)
    if (prefixed === path) continue
    next = next.replaceAll(`'${path}'`, `'${prefixed}'`).replaceAll(`"${path}"`, `"${prefixed}"`)
  }
  return next
}

export function prefixLocationAssign(code: string, base: string): string {
  if (!siteRoot(base)) return code
  return code.replace(
    /((?:window\.)?location\.href\s*=\s*)(['"])(\/(?!\/)[^'"]*)\2/g,
    (full, lead: string, quote: string, path: string) => {
      const next = withSiteBase(path, base)
      return next === path ? full : `${lead}${quote}${next}${quote}`
    },
  )
}

export function prefixVueSfc(code: string, base: string): string {
  if (!siteRoot(base)) return code
  const withTemplate = code.replace(
    /<template(\s[^>]*)?>([\s\S]*?)<\/template>/g,
    (_full, attrs: string | undefined, inner: string) => {
      return `<template${attrs ?? ''}>${prefixRootAttributes(inner, base)}</template>`
    },
  )
  return prefixLocationAssign(withTemplate, base)
}
