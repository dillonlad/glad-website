// Makes the A4 posters with each shop's check-in QR code: npm run check-in-posters
//
// Output, in check-in-posters.local/ (git-ignored, as it holds the key):
//   lowdham.pdf, calverton.pdf   to print (.html copies too, to print from a browser if Chrome or Edge isn't found)
//   lowdham.png, calverton.png   the same as pictures, which any program can open
//   key.txt                      the key inside the codes. Set WEBSITE_CHECK_IN_KEY to it on the API.
//
// The first run makes a key; later runs reuse it, so reprints match what's on the wall. To retire the old codes,
// delete key.txt, run this again, change WEBSITE_CHECK_IN_KEY and put up the new posters.
// To try the codes on another address: npm run check-in-posters -- http://192.168.1.10:5173

import { execFileSync } from 'node:child_process'
import { randomInt } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import QRCode from 'qrcode'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'check-in-posters.local')
const site = (process.argv[2] ?? 'https://gladpharmacy.co.uk').replace(/\/$/, '')
const SHOPS = [
  { id: 'lowdham', name: 'Lowdham' },
  { id: 'calverton', name: 'Calverton' },
]

mkdirSync(out, { recursive: true })
const keyFile = join(out, 'key.txt')
if (!existsSync(keyFile)) {
  const letters = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  writeFileSync(keyFile, Array.from({ length: 20 }, () => letters[randomInt(letters.length)]).join('') + '\n')
}
const key = readFileSync(keyFile, 'utf8').trim()
if (!/^[A-Za-z0-9_-]{12,200}$/.test(key)) throw new Error('key.txt should hold one key of letters and numbers, at least 12 long.')

const font = (name) => pathToFileURL(join(root, 'src/assets/fonts', name)).href
// The same drawing as <Logo> in src/components/Brand.tsx.
const LOGO = `<svg class="logo" viewBox="0 0 2000 700" role="img" aria-label="Glad Pharmacy">
  <g transform="translate(1594 0) scale(1.84)">
    <path d="M35.3 164.7A91.5 91.5 0 0 1 164.7 35.3" fill="none" stroke="#4689c8" stroke-width="17"/>
    <path d="M164.7 35.3A91.5 91.5 0 0 1 35.3 164.7" fill="none" stroke="#5cb85c" stroke-width="17"/>
    <path d="M82 82V43a18 18 0 0 1 36 0V82ZM82 82H43a18 18 0 0 0 0 36H82ZM82 82H118L82 118Z" fill="#5cb85c"/>
    <path d="M118 82H157a18 18 0 0 1 0 36H118ZM82 118V157a18 18 0 0 0 36 0V118ZM118 82V118H82Z" fill="#4689c8"/>
  </g>
  <text x="12" y="598" textLength="1975" lengthAdjust="spacingAndGlyphs" font-family="Nunito" font-weight="800" font-size="312"><tspan fill="#4689c8">Glad</tspan><tspan fill="#5cb85c">Pharmacy</tspan></text>
  <path d="M32 645H1868Q1912 645 1930 598" fill="none" stroke="#5cb85c" stroke-width="30" stroke-linecap="round"/>
</svg>`

const poster = (shop, qr) => `<!doctype html>
<html lang="en-GB">
<meta charset="utf-8">
<title>Check in at ${shop.name}</title>
<style>
  @font-face { font-family: 'Young Serif'; src: url('${font('young-serif-400-latin.woff2')}'); }
  @font-face { font-family: 'Atkinson Hyperlegible Next'; font-weight: 200 800; src: url('${font('atkinson-hyperlegible-next-latin.woff2')}'); }
  @font-face { font-family: 'Nunito'; font-weight: 200 1000; src: url('${font('nunito-latin.woff2')}'); }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 210mm; height: 296mm; display: grid; grid-template-rows: auto 1fr auto; overflow: hidden;
    font: 400 18pt/1.35 'Atkinson Hyperlegible Next', sans-serif; color: #10263b; background: #fff; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  header { padding: 14mm 18mm 15mm; color: #fff; background: #163d63; }
  h1 { font: 400 50pt/1.08 'Young Serif', serif; }
  header p { margin-top: 5mm; font-size: 21pt; color: #c9d8e8; }
  main { display: grid; align-content: center; justify-items: center; gap: 9mm; }
  .qr { width: 112mm; }
  .qr svg { display: block; width: 100%; }
  ol { display: grid; gap: 2.5mm; padding-left: 1.2em; font-size: 21pt; font-weight: 700; }
  footer { display: flex; align-items: center; justify-content: space-between; gap: 10mm; margin: 0 18mm; padding: 6mm 0 12mm; border-top: .5mm solid #c5d0da; }
  .logo { flex: none; width: 52mm; }
</style>
<header>
  <h1>Here to collect a prescription?</h1>
  <p>Help us in our mission to reduce your waiting times. Check in on your phone, so we know you’re here.</p>
</header>
<main>
  <div class="qr">${qr}</div>
  <ol>
    <li>Point your phone’s camera at the code</li>
    <li>Tap the link that appears</li>
    <li>Give your name, and we’ll be with you</li>
  </ol>
</main>
<footer>
  <p>No phone? No problem.<br>Just tell us at the counter.</p>
  ${LOGO}
</footer>
</html>
`

const browser = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(existsSync)

for (const shop of SHOPS) {
  const qr = await QRCode.toString(`${site}/check-in/${shop.id}#k=${key}`, {
    type: 'svg',
    errorCorrectionLevel: 'Q', // still scans with a crease or a smudge
    margin: 4,
    color: { dark: '#10263b', light: '#ffffff' },
  })
  const html = join(out, `${shop.id}.html`)
  writeFileSync(html, poster(shop, qr))
  if (!browser) continue
  const profile = mkdtempSync(join(tmpdir(), 'glad-posters-'))
  try {
    const run = (...args) =>
      execFileSync(browser, ['--headless', '--disable-gpu', `--user-data-dir=${profile}`, ...args, pathToFileURL(html).href], {
        stdio: 'ignore',
        timeout: 45000,
      })
    run('--no-pdf-header-footer', `--print-to-pdf=${join(out, `${shop.id}.pdf`)}`)
    // A4 at 96 dots an inch, three times over.
    run('--hide-scrollbars', '--window-size=794,1123', '--force-device-scale-factor=3', `--screenshot=${join(out, `${shop.id}.png`)}`)
  } finally {
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 })
  }
}
console.log(`Posters for ${site} are in ${out}`)
console.log(browser ? 'Print the PDFs at actual size.' : 'Chrome or Edge wasn’t found: open the .html files in a browser and print them.')
console.log('Set WEBSITE_CHECK_IN_KEY on the API to what’s in key.txt.')
