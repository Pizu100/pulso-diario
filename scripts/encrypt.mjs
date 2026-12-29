// Cifra dist/index.html con contraseña (AES-256-GCM + PBKDF2 310k iteraciones) -> docs/index.html
// El HTML público solo contiene texto cifrado; se descifra en el navegador del usuario.
// Uso: PULSO_PASSWORD="clave" node scripts/encrypt.mjs [entrada.html] [salida.html]
import fs from 'node:fs'
import path from 'node:path'
import { webcrypto as crypto } from 'node:crypto'

const ITER = 310000
const b64 = (u8) => Buffer.from(u8).toString('base64')

export async function encryptHtml(plain, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const base = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  )
  const ct = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain)),
  )
  return { salt: b64(salt), iv: b64(iv), ct: b64(ct), iter: ITER }
}

export function loaderPage(payload) {
  const favicon =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%230ea5e9'/%3E%3Cstop offset='1' stop-color='%234f46e5'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='16' fill='url(%23g)'/%3E%3Cpath d='M12 34h10l6-14 8 24 6-10h10' fill='none' stroke='%23fff' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#060913">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Pulso">
<link rel="icon" href="${favicon}">
<link rel="apple-touch-icon" href="${favicon}">
<title>Pulso · Acceso privado</title>
<style>
  *{box-sizing:border-box}
  body{
    margin:0;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:20px;
    background:#060913;
    background-image:
      radial-gradient(at 15% 10%, rgba(56,189,248,.18) 0px, transparent 50%),
      radial-gradient(at 88% 8%, rgba(244,63,94,.14) 0px, transparent 48%),
      radial-gradient(at 50% 95%, rgba(99,102,241,.16) 0px, transparent 55%);
    color:#f8fafc;
    font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,sans-serif;
  }
  form{
    width:min(94vw,380px);display:flex;flex-direction:column;gap:14px;padding:28px 24px;
    border:1px solid rgba(255,255,255,.12);border-radius:26px;
    background:linear-gradient(160deg, rgba(19,25,42,.88), rgba(10,14,26,.94));
    backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);
    box-shadow:0 24px 60px rgba(0,0,0,.65), inset 0 1px 0 rgba(255,255,255,.1);
  }
  .brand{display:flex;align-items:center;gap:12px}
  .logo{
    width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex-shrink:0;
    background:linear-gradient(135deg,#0ea5e9,#4f46e5);
    box-shadow:0 8px 22px rgba(14,165,233,.4);
  }
  h1{margin:0;font-size:20px;letter-spacing:-.02em;font-weight:700}
  .sub{margin:2px 0 0;font-size:12px;color:#94a3b8}
  input[type="password"]{
    width:100%;font-size:16px;padding:13px 14px;border-radius:14px;outline:none;
    border:1px solid rgba(255,255,255,.12);background:rgba(4,6,13,.65);color:#f8fafc;
    transition:border-color .15s, box-shadow .15s;
  }
  input[type="password"]:focus{
    border-color:rgba(56,189,248,.65);box-shadow:0 0 0 3px rgba(56,189,248,.16);
  }
  label{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#cbd5e1;cursor:pointer;user-select:none}
  button{
    width:100%;font-size:15px;font-weight:600;padding:13px;border-radius:14px;border:0;color:#fff;cursor:pointer;
    background:linear-gradient(135deg,#0ea5e9,#4f46e5);
    box-shadow:0 8px 24px rgba(14,165,233,.32);transition:opacity .15s, transform .1s;
  }
  button:active{transform:scale(.99)}
  button:disabled{opacity:.65;cursor:wait}
  #err{color:#fb7185;font-size:12.5px;min-height:1.2em;text-align:center}
  .foot{font-size:11px;color:#64748b;text-align:center;line-height:1.4}
</style>
</head>
<body>
<form id="f" autocomplete="off">
  <div class="brand">
    <div class="logo">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
    </div>
    <div>
      <h1>Pulso</h1>
      <p class="sub">Telemetría visual de mercado · cifrado AES-256</p>
    </div>
  </div>
  <input id="pw" type="password" placeholder="Contraseña de acceso" autocomplete="current-password" autofocus>
  <label><input id="rem" type="checkbox" checked> Recordar en este dispositivo</label>
  <button id="btn" type="submit">Desbloquear</button>
  <div id="err"></div>
  <div class="foot">Descifrado 100% local en tu navegador · PBKDF2 310k + AES-256-GCM</div>
</form>
<script>
const P = ${JSON.stringify(payload)};
const u8 = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
async function openApp(pw) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: u8(P.salt), iterations: P.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8(P.iv) }, key, u8(P.ct));
  const html = new TextDecoder().decode(pt);
  document.open();
  document.write(html);
  document.close();
}
async function go(pw, remember) {
  const btn = document.getElementById('btn');
  const err = document.getElementById('err');
  err.textContent = '';
  btn.disabled = true;
  btn.textContent = 'Descifrando…';
  try {
    await openApp(pw);
    if (remember) localStorage.setItem('pulso_pw', pw);
  } catch (e) {
    localStorage.removeItem('pulso_pw');
    err.textContent = 'Contraseña incorrecta o contenido dañado.';
    btn.disabled = false;
    btn.textContent = 'Desbloquear';
  }
}
document.getElementById('f').addEventListener('submit', (e) => {
  e.preventDefault();
  go(document.getElementById('pw').value, document.getElementById('rem').checked);
});
const saved = localStorage.getItem('pulso_pw');
if (saved) go(saved, true);
</script>
</body>
</html>`
}

if (process.argv[1]?.endsWith('encrypt.mjs')) {
  const pw = process.env.PULSO_PASSWORD
  if (!pw || pw.length < 12) {
    console.error('Define PULSO_PASSWORD (mínimo 12 caracteres).')
    process.exit(2)
  }
  const input = process.argv[2] || path.join('dist', 'index.html')
  const output = process.argv[3] || path.join('docs', 'index.html')
  fs.mkdirSync(path.dirname(output), { recursive: true })
  const payload = await encryptHtml(fs.readFileSync(input, 'utf8'), pw)
  fs.writeFileSync(output, loaderPage(payload))
  console.log(`✔ ${output} (${Math.round(fs.statSync(output).size / 1024)} KB, cifrado AES-256-GCM)`)
}
