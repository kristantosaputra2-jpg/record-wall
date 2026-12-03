// Builds one fully offline copy of the page: every image and both fonts embedded.
//   node tools/build-offline.mjs            → record-wall-offline.html
// Needs Node 18+ and internet once (to download the images and fonts).
import { readFile, writeFile } from 'node:fs/promises'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
const toDataUri = async (url, fallback) => {
  const res = await fetch(url, { headers: { 'User-Agent': UA } })
  if (!res.ok) throw new Error(`Download failed (${res.status}): ${url}`)
  const type = res.headers.get('content-type')?.split(';')[0] || fallback
  return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`
}

let html = await readFile(new URL('../index.html', import.meta.url), 'utf8')

// Images: the page builds its URLs from IMG(id, w, q), so embed each one into a lookup table
const ids = [...html.matchAll(/IMG\('([^']+)', (\d+), (\d+)\)/g)]
const coverIds = [...html.matchAll(/'(hf_\d+_\d+_[0-9a-f-]+)'\]/g)].map((m) => m[1])
const base = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2F'
const table = {}
for (const [, id, w, q] of ids) table[`${id}|${w}|${q}`] = await toDataUri(`${base}${id}.png&w=${w}&q=${q}`, 'image/webp')
for (const id of coverIds) table[`${id}|800|85`] = await toDataUri(`${base}${id}.png&w=800&q=85`, 'image/webp')
html = html.replace(
  /const IMG = \(id, w, q\) => `[^`]+`;/,
  `const EMBED = ${JSON.stringify(table)};\nconst IMG = (id, w, q) => EMBED[id + '|' + w + '|' + q];`,
)

// Fonts: latin subset as embedded woff2
const fontsHref = html.match(/<link href="(https:\/\/fonts\.googleapis\.com[^"]+)"/)[1].replace(/&amp;/g, '&')
let css = await (await fetch(fontsHref, { headers: { 'User-Agent': UA } })).text()
css = css.split(/(?=\/\* )/).filter((b) => b.startsWith('/* latin */')).join('\n')
for (const url of [...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g) ?? [])]) css = css.split(url).join(await toDataUri(url, 'font/woff2'))
html = html
  .replace(/\s*<link rel="preconnect"[^>]*>/g, '')
  .replace(/\s*<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, '')
  .replace('<style>', `<style>${css}\n`)

await writeFile(new URL('../record-wall-offline.html', import.meta.url), html)
console.log(`record-wall-offline.html written (${(html.length / 1024 / 1024).toFixed(1)} MB, ${Object.keys(table).length} images)`)
