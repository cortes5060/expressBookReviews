# Book Review Application — referencia didáctica asistida por IA

Esta copia de estudio fue preparada por ChatGPT a partir del ZIP de la plantilla IBM suministrado por el estudiante. No es una declaración de autoría del estudiante ni una entrega de Coursera. Revisa los métodos, adapta tu implementación y respeta las reglas del código de honor de la evaluación.

## Ejecutar
```sh
npm install
npm start
```
Servidor local: http://127.0.0.1:5000. Para ejecutar las pruebas independientes: `npm test`.

## Conceptos y archivos
- `index.js`: Express, sesión, validación JWT.
- `router/general.js`: rutas GET, registro, ejemplos de Axios con callback, Promise y async/await.
- `router/auth_users.js`: usuarios de prueba, contraseñas con hash, login y reseñas propias.
- `test/api.test.js`: comprobaciones HTTP reales, sin revelar cookies ni claves.

## Alcance
Aplicación de práctica en memoria: pierde los cambios al reiniciar. Secretos aleatorios por proceso salvo variables de entorno. No se recomienda para producción; no incluye base de datos persistente, administración de usuarios, HTTPS ni auditoría de dependencias. El archivo de pruebas informa del ambiente local únicamente: no demuestra que MARK o Coursera haya calificado el proyecto.

## Créditos
Plantilla de IBM Developer Skills Network; licencia de la plantilla incluida en la raíz del ZIP. Adaptación de referencia asistida por IA.
