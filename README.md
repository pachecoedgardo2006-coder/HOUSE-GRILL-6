# 🪵 House Grill 6

**House Grill 6** es una aplicación web para la gestión operativa de un restaurante de comidas rápidas dentro de conjuntos residenciales. El sistema integra pedidos, inventario, historial, estadísticas, autenticación administrativa y un flujo público de compra con pagos mediante **Interledger Open Payments**.

El proyecto está organizado como un monorepo con frontend SPA, backend REST y persistencia PostgreSQL en Supabase.

---

## 🌐 Aplicación desplegada

- **Frontend — Netlify:** https://housegrill6.netlify.app
- **Backend — Render:** https://housegrill-6.onrender.com
- **Base de datos:** Supabase PostgreSQL

> La integración de pagos usa wallets de prueba de Interledger para fines de demostración y hackatón.

---

## ✨ Funcionalidades principales

### Panel administrativo

- Inicio de sesión con JWT.
- Gestión de pedidos activos.
- Cambio de estado de pedidos.
- Control de inventario.
- Devolución automática de stock cuando un pedido es cancelado.
- Historial de pedidos.
- Panel de estadísticas operativas y financieras.

### Experiencia pública del cliente

- Menú público sin autenticación.
- Carrito de compras.
- Checkout con datos de entrega.
- Creación de pedidos para pago en línea.
- Redirección a Interledger Open Payments.
- Confirmación visual del pago aprobado o fallido.

### Pagos con Interledger

- Creación de `incoming payment`.
- Creación de `quote`.
- Solicitud de autorización interactiva.
- Redirección al test wallet.
- Continuación del grant mediante `interact_ref`.
- Creación de `outgoing payment`.
- Registro del pago en PostgreSQL.
- Actualización automática de `pedidos.estado_pago`.

---

## ☁️ Arquitectura cloud

### Frontend

La SPA está construida con Vite y JavaScript Vanilla. Se despliega en Netlify y utiliza navegación basada en hash:

```text
#/menu
#/carrito
#/checkout
#/confirmacion
```

### Backend

El backend utiliza Node.js, Express y ES Modules. Se despliega en Render y expone una API REST bajo el prefijo `/api`.

Al iniciar, el servidor verifica la conexión con PostgreSQL mediante una consulta `SELECT NOW()`.

### Base de datos

Supabase PostgreSQL es la fuente única de verdad del sistema. El backend se conecta mediante `pg`, SSL y la variable `DATABASE_URL`.

---

## 🛠️ Stack tecnológico

### Frontend

- Vite
- JavaScript Vanilla
- Tailwind CSS v4
- Axios
- Router SPA basado en hash

### Backend

- Node.js
- Express
- PostgreSQL con `pg`
- Supabase
- JSON Web Tokens
- bcryptjs
- cors
- dotenv

### Pagos

- `@interledger/open-payments`
- `uuid`
- Interledger Test Wallet
- Open Payments / GNAP

### Despliegue

- Netlify
- Render
- Supabase

---

## 📂 Estructura del proyecto

```text
HOUSE-GRILL-6/
├── .env
├── .env.example
├── .gitignore
├── Dockerfile
├── package.json
├── package-lock.json
├── README.md
│
├── backend/
│   ├── index.js
│   ├── package.json
│   ├── package-lock.json
│   ├── agregar_admin_supabase.js
│   ├── privatesender.key              # No se versiona
│   ├── privatereceiver.key            # No se versiona
│   │
│   └── src/
│       ├── app.js
│       │
│       ├── config/
│       │   └── db.js
│       │
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── estadisticas.controller.js
│       │   ├── historial.controller.js
│       │   ├── inventario.controller.js
│       │   ├── pedidos.controller.js
│       │   ├── productos.controller.js
│       │   └── pagos.controller.js
│       │
│       ├── middleware/
│       │   └── authMiddleware.js
│       │
│       ├── routes/
│       │   ├── estadisticas.routes.js
│       │   ├── historial.routes.js
│       │   ├── inventario.routes.js
│       │   ├── pedidos.routes.js
│       │   ├── publico.routes.js
│       │   └── pagos.routes.js
│       │
│       └── services/
│           └── pagos/
│               ├── clients.js
│               └── flow.js
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    │
    └── src/
        ├── main.js
        ├── style.css
        │
        ├── components/
        │   ├── CarritoFlotante.js
        │   ├── FormPedido.js
        │   ├── PublicHeader.js
        │   ├── TarjetaPedido.js
        │   └── Toast.js
        │
        ├── services/
        │   └── api.js
        │
        ├── state/
        │   └── carrito.js
        │
        └── views/
            ├── carrito/
            ├── checkout/
            ├── confirmacion/
            ├── estadisticas/
            ├── historial/
            ├── inventario/
            ├── login/
            ├── menu/
            └── pedidos/
```

---

## 💳 Integración de Interledger Open Payments

La integración usa dos wallets de prueba:

- **Sender:** wallet emisora utilizada por el cliente durante la demostración.
- **Receiver:** wallet receptora del restaurante.

Cada wallet tiene:

- Wallet Address URL.
- Key ID.
- Llave privada asociada.

Las Wallet Address URL deben tener formato HTTPS:

```text
https://ilp.interledger-test.dev/nombre-wallet
```

No deben configurarse como payment pointer con `$`.

### Flujo de pago

```text
Cliente confirma el carrito
        ↓
POST /api/pedidos/usuario
        ↓
Pedido creado con estado_pago = pendiente
        ↓
POST /api/pagos/iniciar
        ↓
Incoming Payment
        ↓
Quote
        ↓
Outgoing Grant interactivo
        ↓
Redirección al Test Wallet
        ↓
El usuario acepta el pago
        ↓
GET /api/pagos/callback?pedido_id=...&interact_ref=...
        ↓
Continue Grant
        ↓
Outgoing Payment
        ↓
pagos.estado = aprobado
pedidos.estado_pago = pagado
        ↓
#/confirmacion?estado=pagado&pedido_id=...
```

### Archivos principales

#### `backend/src/services/pagos/clients.js`

- Carga las variables de entorno.
- Valida las Wallet Address URL.
- Resuelve las rutas de las llaves privadas.
- Inicializa los clientes autenticados sender y receiver.
- No contiene credenciales hardcodeadas.

#### `backend/src/services/pagos/flow.js`

Contiene las operaciones de Open Payments:

```js
crearIncomingPayment(monto)
crearQuote(incomingPaymentId)
crearOutgoingGrant(quoteId, finishUri)
continuarGrant(accessToken, url, interactRef)
crearOutgoingPayment(quoteId, outgoingAccessToken)
```

También convierte el total del pedido a unidades mínimas según el `assetScale` de la wallet.

Ejemplo para COP con `assetScale: 2`:

```text
50.000,00 COP → 5.000.000 unidades mínimas
```

#### `backend/src/controllers/pagos.controller.js`

- Obtiene el total directamente desde `pedidos.total`.
- Inicia el flujo de pago.
- Guarda el grant pendiente en la tabla `pagos`.
- Procesa el callback.
- Actualiza el resultado en `pagos` y `pedidos`.
- Redirige al frontend con estado `pagado` o `fallido`.

---

## 🔌 Endpoints

### Rutas públicas

#### Productos públicos

```http
GET /api/productos
```

#### Crear pedido de cliente

```http
POST /api/pedidos/usuario
Content-Type: application/json
```

Ejemplo:

```json
{
  "cliente_nombre": "CLIENTE PRUEBA",
  "torre_bloque": "TORRE 1",
  "apartamento": "101",
  "telefono": "3000000000",
  "items": [
    {
      "producto_id": 2,
      "cantidad": 1
    }
  ]
}
```

#### Iniciar pago

```http
POST /api/pagos/iniciar
Content-Type: application/json
```

```json
{
  "pedido_id": 3
}
```

Respuesta:

```json
{
  "redirectUrl": "https://auth.interledger-test.dev/interact/...",
  "pago_id": 1,
  "reutilizado": false
}
```

#### Callback de Interledger

```http
GET /api/pagos/callback
```

Query params:

```text
pedido_id
interact_ref
```

### Rutas administrativas

Las rutas de inventario, pedidos, historial y estadísticas requieren JWT.

```text
/api/inventario
/api/pedidos
/api/historial
/api/estadisticas
```

---

## 🗄️ Estructura de pagos en PostgreSQL

La integración utiliza la tabla:

```sql
CREATE TABLE IF NOT EXISTS pagos (
    id SERIAL PRIMARY KEY,
    pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    proveedor TEXT NOT NULL DEFAULT 'interledger',
    referencia_externa TEXT,
    monto DECIMAL(10,2) NOT NULL CHECK (monto >= 0),
    estado TEXT NOT NULL DEFAULT 'pendiente'
        CHECK (estado IN ('pendiente', 'aprobado', 'rechazado')),
    raw_response JSONB,
    fecha TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

La tabla `pedidos` debe incluir:

```sql
ALTER TABLE pedidos
ADD COLUMN IF NOT EXISTS estado_pago TEXT NOT NULL DEFAULT 'pendiente';
```

Estados usados:

### `pedidos.estado_pago`

```text
pendiente
pagado
fallido
```

### `pagos.estado`

```text
pendiente
aprobado
rechazado
```

---

## 🔐 Variables de entorno

El proyecto utiliza un único archivo `.env` en la raíz:

```text
HOUSE-GRILL-6/.env
```

Ejemplo:

```env
# Servidor
PORT=3000
NODE_ENV=development

# PostgreSQL / Supabase
DATABASE_URL=postgresql://USUARIO:CONTRASENA@HOST:6543/postgres

# Autenticación
JWT_SECRET=REEMPLAZAR_CON_UN_SECRETO_LARGO

# Open Payments - Sender
SENDER_WALLET=https://ilp.interledger-test.dev/WALLET_EMISORA
SENDER_KEY_ID=REEMPLAZAR_CON_KEY_ID
PRIVATE_SENDER_KEY_PATH=./backend/privatesender.key

# Open Payments - Receiver
RECEIVER_WALLET=https://ilp.interledger-test.dev/WALLET_RECEPTORA
RECEIVER_KEY_ID=REEMPLAZAR_CON_KEY_ID
PRIVATE_RECEIVER_KEY_PATH=./backend/privatereceiver.key

# URLs
BASE_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173

# Vigencia del incoming payment
OPEN_PAYMENTS_EXPIRY_MINUTES=10
```

No deben hardcodearse:

```text
DATABASE_URL
JWT_SECRET
SENDER_KEY_ID
RECEIVER_KEY_ID
tokens de grants
contenido de las llaves privadas
```

---

## 🚫 Archivos que no se versionan

El `.gitignore` debe incluir:

```gitignore
node_modules/
dist/
.env
*.key
*.key.*
*.pem
```

Nunca deben subirse:

```text
.env
backend/privatesender.key
backend/privatereceiver.key
```

---

## 🚀 Instalación local

### 1. Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO
cd HOUSE-GRILL-6
```

### 2. Instalar dependencias

Desde la raíz:

```bash
npm install
```

Backend:

```bash
cd backend
npm install
```

Frontend:

```bash
cd ../frontend
npm install
```

### 3. Configurar variables

Crea `.env` en la raíz y agrega las variables indicadas anteriormente.

### 4. Agregar las llaves privadas

Ubica las llaves descargadas del test wallet en:

```text
backend/privatesender.key
backend/privatereceiver.key
```

### 5. Ejecutar el backend

```bash
cd backend
npm run dev
```

Disponible en:

```text
http://localhost:3000
```

### 6. Ejecutar el frontend

En otra terminal:

```bash
cd frontend
npm run dev
```

Disponible en:

```text
http://localhost:5173
```

---

## 🧪 Prueba del flujo público

1. Abrir:

```text
http://localhost:5173/#/menu
```

2. Agregar un producto al carrito.
3. Ir a pagar.
4. Completar los datos de entrega.
5. Presionar **Pagar**.
6. Autorizar la operación en Interledger.
7. Regresar a:

```text
#/confirmacion?estado=pagado&pedido_id=...
```

Un pago exitoso debe dejar:

```text
pedidos.estado_pago = pagado
pagos.estado = aprobado
```

---

## 🧾 Scripts disponibles

### Backend

```bash
npm run dev
npm start
```

### Frontend

```bash
npm run dev
npm run build
npm run preview
```

### Monorepo

El proyecto puede utilizar `concurrently` para ejecutar frontend y backend desde la raíz, según los scripts definidos en el `package.json` principal.

---

## 🔒 Seguridad y control de acceso

- Las vistas administrativas requieren token JWT.
- Las rutas públicas están separadas de las rutas administrativas.
- Las contraseñas se almacenan con bcryptjs.
- El backend valida el token mediante middleware.
- El frontend guarda la sesión administrativa en `sessionStorage`.
- Las llaves privadas y el `.env` permanecen fuera de Git.
- El monto de Interledger se obtiene desde PostgreSQL y no desde el navegador.

---

## 🎨 Reglas de diseño

La interfaz mantiene una estética urbana e industrial:

- Fondo principal `slate-950`.
- Bordes `slate-900`.
- Rojo fuego para acciones principales.
- Mostaza caliente para totales y llamadas de atención.
- Tipografía pesada y mayúsculas.
- Componentes rectos y de alto contraste.
- Manipulación del DOM sin frameworks reactivos.

---

## ✅ Estado del proyecto

Actualmente están operativos:

- Panel administrativo.
- Autenticación JWT.
- Inventario.
- Pedidos.
- Historial.
- Estadísticas.
- Menú público.
- Carrito.
- Checkout.
- Integración con Interledger Open Payments.
- Confirmación de pago.
- Persistencia de pagos en Supabase.

---

## 👥 Contexto

Proyecto desarrollado para una mini-hackatón de Interledger, utilizando Open Payments y wallets de prueba para demostrar un flujo completo de compra en pesos colombianos.
