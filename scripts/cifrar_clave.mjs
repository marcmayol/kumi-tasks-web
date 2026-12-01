// Cifra la clave del flujo de n8n con la contraseña de la web y escribe config.js.
// La web solo guarda la clave cifrada: sin la contraseña no se puede leer.
//
//   node scripts/cifrar_clave.mjs "<contraseña>" [ruta de la clave de n8n]
//
// Por defecto lee la clave de ~/.claves-android/kumi-tasks-n8n-clave.txt.
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = "https://vps24874.cubepath.net/webhook/kumi-tasks";
const ITERACIONES = 600000;

const [contrasena, rutaClave = join(homedir(), ".claves-android/kumi-tasks-n8n-clave.txt")] = process.argv.slice(2);
if (!contrasena) {
  console.error('Uso: node scripts/cifrar_clave.mjs "<contraseña>" [ruta de la clave]');
  process.exit(1);
}
const clave = readFileSync(rutaClave, "utf8").trim();

const { subtle } = globalThis.crypto;
const getRandomValues = (a) => globalThis.crypto.getRandomValues(a);
const sal = getRandomValues(new Uint8Array(16));
const iv = getRandomValues(new Uint8Array(12));
const material = await subtle.importKey("raw", new TextEncoder().encode(contrasena), "PBKDF2", false, ["deriveKey"]);
const aes = await subtle.deriveKey(
  { name: "PBKDF2", salt: sal, iterations: ITERACIONES, hash: "SHA-256" },
  material, { name: "AES-GCM", length: 256 }, false, ["encrypt"],
);
const cifrada = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, aes, new TextEncoder().encode(clave)));

const b64 = (b) => Buffer.from(b).toString("base64");
const config = {
  base: BASE,
  iteraciones: ITERACIONES,
  sal: b64(sal),
  iv: b64(iv),
  clave: b64(cifrada),
};
const destino = join(dirname(fileURLToPath(import.meta.url)), "..", "config.js");
writeFileSync(destino, `// Generado por scripts/cifrar_clave.mjs. La clave de n8n va cifrada con la contraseña.\nwindow.KUMI = ${JSON.stringify(config, null, 2)};\n`);
console.log(`config.js escrito (${destino})`);
