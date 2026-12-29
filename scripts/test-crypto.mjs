import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import { webcrypto as crypto } from 'node:crypto'

const distHtml = fs.readFileSync('dist/index.html', 'utf8')
const docsHtml = fs.readFileSync('docs/index.html', 'utf8')

// 1. Validate dist/index.html is standalone and syntactically valid JS
assert(!/src="\/assets\//i.test(distHtml), 'dist/index.html todavía referencia assets externos')
assert(!/href="\/assets\//i.test(distHtml), 'dist/index.html todavía referencia CSS externo')
const scripts = [...distHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)]
assert(scripts.length >= 1, 'dist/index.html sin <script> inline')
for (const s of scripts) {
  new vm.Script(s[1])
}

// 2. Validate docs/index.html does NOT leak plaintext or password
const pw = process.env.PULSO_PASSWORD
assert(pw && pw.length >= 12, 'Falta PULSO_PASSWORD en entorno para verificar descifrado')
assert(!docsHtml.includes(pw), '¡ALERTA! docs/index.html contiene la contraseña en texto plano')
assert(!docsHtml.includes('Bono del Tesoro EE. UU.'), '¡ALERTA! docs/index.html contiene contenido sin cifrar')

// 3. Round-trip decrypt docs/index.html payload
const m = docsHtml.match(/const P = (\{.*?\});/s)
assert(m, 'No se encontró payload cifrado en docs/index.html')
const P = JSON.parse(m[1])
const u8 = (b) => Uint8Array.from(Buffer.from(b, 'base64'))

async function decryptWith(pass) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: u8(P.salt), iterations: P.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8(P.iv) }, key, u8(P.ct))
  return new TextDecoder().decode(pt)
}

const decrypted = await decryptWith(pw)
assert.equal(decrypted, distHtml, 'El HTML descifrado no coincide byte a byte con dist/index.html')

let failedWrong = false
try {
  await decryptWith('clave-incorrecta-12345')
} catch {
  failedWrong = true
}
assert(failedWrong, 'Una contraseña incorrecta no debería poder descifrar')

console.log('✔ test-crypto OK: HTML autónomo válido + AES-256-GCM verificado ida y vuelta + clave errónea rechazada.')
