# House Grill 6 - Dashboard de Administracion y Carta Digital para Restaurantes

House Grill 6 es una plataforma integral de gestion operativa y pedidos en linea, disenada para restaurantes de comidas rapidas que operan dentro de conjuntos residenciales y entornos comerciales.

El sistema unifica el flujo logistico, financiero y de inventario desde una interfaz administrativa centralizada, e incluye una carta digital publica con carrito de compras y pasarela de pago para clientes finales.

---

## Arquitectura y Despliegue

El sistema se encuentra disenado para operar tanto en entornos cloud de alta disponibilidad como en entornos locales de desarrollo:

- **Frontend (Netlify):** Aplicacion SPA desplegada de forma estatica en Netlify (`https://housegrill6.netlify.app`), con gestion de rutas por Hash, division de vistas publicas y panel administrativo protegido.
- **Backend (Render):** Servidor API REST basado en Node.js y Express desplegado en contenedor web en Render (`https://housegrill-6.onrender.com`), con verificacion automatica de conectividad al arranque.
- **Persistencia Dual (Supabase PostgreSQL y SQLite Local):**
  - **Modo Cloud (Supabase):** Base de datos PostgreSQL alojada en Supabase con conexion SSL mediante Transaction Pooler (puerto 6543) e IPv4 fija.
  - **Modo Local (SQLite):** Motor SQLite nativo integrado (`node:sqlite`) con auto-inicializacion de esquemas, migraciones y sembrado automatico de catalogo y usuario administrador para desarrollo offline.
- **Pasarela de Pagos (Interledger Open Payments):** Procesamiento de cobros y pagos digitales mediante el protocolo abierto Interledger.

---

## Stack Tecnologico

Arquitectura Monorepo desacoplada y ligera, sin sobrecarga de frameworks reactivos:

- **Frontend:** Vite, JavaScript Vanilla (manipulacion modular estructurada del DOM mediante funciones nativas).
- **Estilos e Identidad Visual:** Tailwind CSS v4 con estetica Dark Premium Glassmorphism (paneles `glass-panel`, tarjetas `glass-card`, desenfoque de fondo `backdrop-blur`, acentos purpura neon, efectos de luz ambiental y bordes suaves `rounded-2xl`/`rounded-3xl`).
- **Cliente HTTP:** Axios configurado mediante instancia centralizada orientada al prefijo `/api` con interceptores de autenticacion y gestion de respuestas.
- **Backend:** Node.js (v24+), Express Framework, CORS para control de politicas de origen cruzado, y Dotenv para gestion de variables de entorno monorepo.
- **Autenticacion y Seguridad:** JSON Web Tokens (JWT) para gestion de sesiones, `bcryptjs` para hashing de contrasenas de administracion (costo 10) y middlewares de autorizacion.
- **Bases de Datos y Persistencia:**
  - Driver `pg` para conexion con PostgreSQL / Supabase.
  - Motor `node:sqlite` con normalizador SQL para traduccion transparente de consultas y transacciones atómicas.
- **Pagos Digitales:** SDK `@interledger/open-payments` para interaccion con wallets y autenticacion GNAP.
- **Entorno de Desarrollo:** Concurrently para orquestacion unificada de procesos en frontend y backend.

---

## Estructura del Proyecto

```text
HOUSE-GRILL-6/
├── .env                                   # Variables de entorno globales (Raiz)
├── .gitignore                             # Exclusion de .env, node_modules y *.sqlite
├── Dockerfile                             # Configuracion de contenedor para despliegue en Render
├── package.json                           # Scripts globales del Monorepo
├── README.md                              # Documentacion tecnica del sistema
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                      # Conmutador transparente (Supabase PostgreSQL / SQLite)
│   │   │   └── sqlite.js                  # Adaptador SQLite local nativo con auto-siembra
│   │   ├── controllers/                   # Logica de negocio y endpoints
│   │   │   ├── auth.controller.js         # Autenticacion y firma de JWT
│   │   │   ├── estadisticas.controller.js # Metricas financieras y logisticas
│   │   │   ├── historial.controller.js    # Auditoria de comandas y filtros
│   │   │   ├── inventario.controller.js   # ABM de productos y control de stock
│   │   │   ├── pagos.controller.js        # Integracion de flujo de pago Interledger
│   │   │   ├── pedidos.controller.js      # Gestion operativa y pedidos de usuario
│   │   │   └── productos.controller.js    # Catalogo publico para clientes
│   │   ├── middleware/
│   │   │   └── authMiddleware.js          # Verificacion JWT con clave secreta
│   │   ├── routes/                        # Definicion de endpoints de la API (/api)
│   │   │   ├── estadisticas.routes.js     
│   │   │   ├── historial.routes.js        
│   │   │   ├── inventario.routes.js       
│   │   │   ├── pagos.routes.js            
│   │   │   ├── pedidos.routes.js          
│   │   │   └── publico.routes.js          
│   │   ├── services/
│   │   │   └── pagos/                     # Clientes y flujo GNAP de Open Payments
│   │   │       ├── clients.js
│   │   │       └── flow.js
│   │   └── app.js                         # Configuracion de Express, CORS y enrutamiento
│   ├── agregar_admin_supabase.js          # Script auxiliar de siembra en Supabase
│   ├── index.js                           # Punto de entrada y verificacion de base de datos
│   └── package.json                       # Dependencias del backend
│
└── frontend/
    ├── public/                            # Recursos estaticos
    ├── src/
    │   ├── components/                    # Componentes modulares reutilizables
    │   │   ├── CarritoFlotante.js         # Widget flotante y panel lateral del carrito
    │   │   ├── FormPedido.js              # Formulario operativo de comanda interna
    │   │   ├── PublicHeader.js            # Encabezado para vistas publicas
    │   │   ├── TarjetaPedido.js           # Tarjeta de monitoreo en cocina
    │   │   └── Toast.js                   # Notificaciones toast dinamicas
    │   ├── services/                      
    │   │   └── api.js                     # Instancia centralizada de Axios
    │   ├── state/
    │   │   └── carrito.js                 # Store reactivo local para items de cliente
    │   ├── views/                         # Vistas modulares SPA
    │   │   ├── carrito/                   # Vista de detalle y gestion de carrito
    │   │   ├── checkout/                  # Finalizacion de compra y datos de entrega
    │   │   ├── confirmacion/              # Pantalla de estado de pago (exito/fallo)
    │   │   ├── estadisticas/              # Metricas, graficos y diagnosticos
    │   │   ├── historial/                 # Bitacora avanzada y filtros por torre/fecha
    │   │   ├── inventario/                # Auditoria y modificacion de stock
    │   │   ├── login/                     # Acceso administrativo
    │   │   ├── menu/                      # Carta digital publica interactiva
    │   │   └── pedidos/                   # Comandero y monitor de cocina en linea
    │   ├── main.js                        # Router centralizado (Hash-based) y orquestador
    │   └── style.css                      # Estilos globales y utilidades Glassmorphism
    ├── index.html                         # Contenedor raiz de la aplicacion
    ├── package.json                       # Dependencias del frontend
    └── vite.config.js                     # Configuracion de Vite
```

---

## Modulos del Core Operativo

1. **Estadisticas y Analitica:** Panel estructurado en 3 areas de control (Gestion Financiera, Control Operativo y Demanda Residencial) con graficos de progreso para rotacion de combos, clientes frecuentes, despachos por torres y alerta de stock critico.
2. **Gestion de Pedidos y Monitor de Cocina:** Flujo modular interactivo para recepcion de ordenes con calculo automatico de cambio/vuelto y actualizacion de estados en tiempo real (`Pendiente`, `En preparacion`, `Entregado`, `Cancelado`).
3. **Auditoria de Inventario:** Control de stock con transacciones SQL atomicas. Descuenta automaticamente los insumos con cada compra y restituye las unidades en caso de anulacion.
4. **Historial y Bitacora:** Consulta avanzada de ordenes archivadas con soporte para filtrado multicriterio por rango de fechas, estado y torre o bloque residencial.
5. **Carta Digital y Checkout de Clientes:** Catalogo publico optimizado con widget de carrito flotante, checkout de entrega residencial y redireccion a pasarela de pagos.

---

## Seguridad y Control de Acceso

1. **Proteccion de Rutas (SPA Router):** El router centralizado en `main.js` intercepta la navegacion. Si no existe un token valido en `sessionStorage`, restringe las rutas administrativas (`#estadisticas`, `#pedidos`, `#inventario`, `#historial`) y redirige al login, permitiendo libre navegacion en rutas publicas de clientes (`#/menu`, `#/carrito`, `#/checkout`, `#/confirmacion`).
2. **Middleware de Autorizacion:** El backend protege todos los endpoints privados mediante verificacion de firmas JWT.
3. **Gestion de Sesiones:** Cierre de sesion seguro con destruccion inmediata del token de acceso en memoria local del cliente.
4. **Cifrado de Credenciales:** Hashing criptografico mediante `bcryptjs` para la proteccion de contrasenas de administradores.

---

## Reglas de Diseno e Ingenieria

- **Sin Frameworks Reactivos:** El frontend se rige por un ciclo de vida limpio manipulando directamente nodos del DOM (`document.createElement`). Se reinician los contenedores (`innerHTML = ''`) antes de cada render para prevenir duplicidad de listeners y fugas de memoria.
- **Persistencia Flexible y Resiliente:** Arquitectura conmutada que permite operar de forma remota sobre Supabase PostgreSQL o de forma local y offline mediante SQLite con idéntica interfaz (`query`, `getClient`).

---

## Configuracion de Variables de Entorno

Crea o configura el archivo `.env` en la raiz del proyecto con las siguientes variables:

```env
# Configuracion de Base de Datos (true = SQLite local, false = Supabase cloud)
USE_SQLITE=true

# Servidor y Seguridad
PORT=3000
JWT_SECRET=tu_clave_secreta_jwt
DATABASE_URL=postgresql://usuario:password@host:6543/postgres

# URLs de Aplicacion
BASE_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173

# Open Payments / Interledger
SENDER_WALLET=https://ilp.interledger-test.dev/enviar
SENDER_KEY_ID=tu_sender_key_id
PRIVATE_SENDER_KEY_PATH=./backend/privatesender.key
RECEIVER_WALLET=https://ilp.interledger-test.dev/test-r
RECEIVER_KEY_ID=tu_receiver_key_id
PRIVATE_RECEIVER_KEY_PATH=./backend/privatereceiver.key
OPEN_PAYMENTS_EXPIRY_MINUTES=10
```

---

## Comandos de Ejecucion

Para instalar dependencias y ejecutar el proyecto en desarrollo:

```bash
# Instalar dependencias en raiz, backend y frontend
npm install
cd backend && npm install && cd ../frontend && npm install && cd ..

# Iniciar backend y frontend simultaneamente
npm run dev
```

Credenciales de prueba para el entorno local (SQLite):
- **Usuario:** `admin`
- **Contrasena:** `admin123`