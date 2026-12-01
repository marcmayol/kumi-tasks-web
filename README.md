# Kumi Tasks web

La versión web de la app Kumi Tasks, en https://tasks.kumiworks.dev. Habla con el mismo flujo «Kumi Tasks» de n8n que la app Android.

La clave de n8n va cifrada en `config.js` (AES-GCM con una clave sacada de la contraseña con PBKDF2, 600.000 vueltas). Sin la contraseña no se puede leer. Es una solución provisional hasta tener servidor propio.

Cambiar la contraseña:

```
node scripts/cifrar_clave.mjs "<contraseña nueva>"
```

Lee la clave de n8n de `~/.claves-android/kumi-tasks-n8n-clave.txt` y reescribe `config.js`. Después, commit y push.
