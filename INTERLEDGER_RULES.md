# Reglas de integración Open Payments

1. Está prohibido escribir credenciales directamente en archivos JavaScript.

2. Estas variables deben leerse exclusivamente desde process.env:
   - DATABASE_URL
   - JWT_SECRET
   - SENDER_WALLET
   - SENDER_KEY_ID
   - PRIVATE_SENDER_KEY_PATH
   - RECEIVER_WALLET
   - RECEIVER_KEY_ID
   - PRIVATE_RECEIVER_KEY_PATH
   - BASE_URL
   - FRONTEND_URL
   - PORT

3. No incluir en el repositorio:
   - .env
   - privatesender.key
   - privatereceiver.key
   - cualquier archivo *.key

4. .env.example solo debe contener nombres de variables y valores ficticios.

5. No guardar el contenido PEM de las llaves privadas dentro de:
   - constants.js
   - clients.js
   - flow.js
   - package.json
   - archivos JSON
   - base de datos
   - logs

6. clients.js debe validar las variables obligatorias y producir un error claro
   cuando falte alguna, sin imprimir sus valores.

7. Nunca imprimir en consola:
   - DATABASE_URL completa
   - JWT_SECRET
   - Key IDs completos cuando no sean necesarios
   - tokens de acceso
   - continueAccessToken
   - contenido de llaves privadas

8. raw_response puede guardar identificadores funcionales del flujo, pero no debe
   exponerse al frontend ni imprimirse completo en producción.

9. Las rutas de las llaves deben resolverse de forma segura desde el backend.
   No asumir que Node siempre se ejecutará desde otro directorio.

10. No modificar:
    - pedidos.controller.js
    - productos
    - inventario

11. Las rutas públicas permitidas son únicamente:
    - POST /api/pagos/iniciar
    - GET /api/pagos/callback

12. El monto del pago debe obtenerse de pedidos.total en la base de datos.
    Nunca debe aceptarse un monto enviado por el navegador.

13. No realizar commits automáticos ni aplicar migraciones automáticamente.
