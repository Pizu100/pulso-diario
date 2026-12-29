// Empaqueta dist-single/app.js + dist-single/app.css en un único dist/index.html autónomo
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const P = (...parts) => path.join(ROOT, ...parts)

const js = await fs.readFile(P('dist-single', 'app.js'), 'utf8')
const css = await fs.readFile(P('dist-single', 'app.css'), 'utf8').catch(() => '')

const safeJs = js.replace(/<\/script/gi, '<\\/script')
const safeCss = css.replace(/<\/style/gi, '<\\/style')

const favicon =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%230ea5e9'/%3E%3Cstop offset='1' stop-color='%234f46e5'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='16' fill='url(%23g)'/%3E%3Cpath d='M12 34h10l6-14 8 24 6-10h10' fill='none' stroke='%23fff' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"

const html = `<!doctype html>
<html lang="es" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="robots" content="noindex,nofollow" />
    <meta name="theme-color" content="#060913" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Pulso" />
    <link rel="icon" href="${favicon}" />
    <link rel="apple-touch-icon" href="${favicon}" />
    <title>Pulso · Telemetría de Mercado</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
    <style>${safeCss}</style>
  </head>
  <body class="antialiased">
    <div id="root"></div>
    <script>${safeJs}</script>
  </body>
</html>`

await fs.mkdir(P('dist'), { recursive: true })
await fs.writeFile(P('dist', 'index.html'), html, 'utf8')
console.log(`✔ dist/index.html autónomo (${Math.round(Buffer.byteLength(html, 'utf8') / 1024)} KB)`)
