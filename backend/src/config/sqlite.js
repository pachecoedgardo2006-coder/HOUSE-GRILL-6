import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ruta del archivo de base de datos SQLite en backend/local_database.sqlite
const dbPath = path.resolve(__dirname, '../../local_database.sqlite');

let dbInstance = null;

export function getDatabase() {
    if (!dbInstance) {
        dbInstance = new DatabaseSync(dbPath);
        // Habilitar claves foráneas y modo WAL para mejor rendimiento
        dbInstance.exec('PRAGMA foreign_keys = ON;');
        dbInstance.exec('PRAGMA journal_mode = WAL;');
        inicializarEsquema(dbInstance);
    }
    return dbInstance;
}

/**
 * Crea las tablas necesarias y siembra los datos iniciales si no existen
 */
function inicializarEsquema(db) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS productos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            descripcion TEXT,
            precio REAL NOT NULL,
            stock INTEGER NOT NULL DEFAULT 0,
            creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS pedidos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            cliente_nombre TEXT NOT NULL,
            torre_bloque TEXT NOT NULL,
            apartamento TEXT NOT NULL,
            telefono TEXT NOT NULL,
            total REAL NOT NULL,
            estado TEXT NOT NULL DEFAULT 'Pendiente',
            tipo_pago TEXT NOT NULL,
            paga_con REAL,
            cambio REAL,
            observaciones TEXT,
            origen TEXT DEFAULT 'admin',
            estado_pago TEXT DEFAULT 'pagado',
            fecha DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS detalle_pedidos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
            producto_id INTEGER NOT NULL REFERENCES productos(id),
            cantidad INTEGER NOT NULL,
            precio_historico REAL NOT NULL
        );

        CREATE TABLE IF NOT EXISTS pagos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pedido_id INTEGER REFERENCES pedidos(id) ON DELETE CASCADE,
            proveedor TEXT DEFAULT 'interledger',
            referencia_externa TEXT,
            monto REAL,
            estado TEXT DEFAULT 'pendiente',
            raw_response TEXT,
            fecha DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);

    // Sembrar usuario admin si no existe
    const adminCheck = db.prepare('SELECT id FROM usuarios WHERE username = ?').get('admin');
    if (!adminCheck) {
        const hash = bcrypt.hashSync('admin123', 10);
        db.prepare('INSERT INTO usuarios (username, password_hash) VALUES (?, ?)').run('admin', hash);
        console.log('👤 [SQLite Local] Usuario administrador inicial creado: usuario="admin", contraseña="admin123"');
    }

    // Sembrar productos de prueba si la tabla está vacía
    const countProductos = db.prepare('SELECT COUNT(*) as count FROM productos').get();
    if (countProductos.count === 0) {
        const productosEjemplo = [
            { nombre: 'HAMBURGUESA ESPECIAL HOUSE', descripcion: 'Doble carne artesanal a la brasa, queso fundido, tocineta crujiente y salsas de la casa', precio: 22000, stock: 25 },
            { nombre: 'HAMBURGUESA SENCILLA', descripcion: 'Carne artesanal a la brasa, lechuga fresca, tomate, queso y papas al hilo', precio: 16000, stock: 30 },
            { nombre: 'COSTILLAS BBQ AL BARRIL', descripcion: '400g de tiernas costillas ahumadas en salsa BBQ artesanal acompañadas de papas rústicas', precio: 32000, stock: 15 },
            { nombre: 'CASERITA MIXTA DE LA CASA', descripcion: 'Pechuga a la plancha, lomo de res, chorizo artesanal, arepa con queso y ensalada', precio: 26000, stock: 20 },
            { nombre: 'SALCHIPAPA SALVAJE', descripcion: 'Papas a la francesa, salchicha premium, queso costeño gratinado, tocineta y salsa tártara', precio: 19000, stock: 18 },
            { nombre: 'MAZORCADA CON TODO', descripcion: 'Maíz tierno desgranado, pollo desmechado, tocineta, queso mozzarella y ripio de papa', precio: 18000, stock: 14 },
            { nombre: 'GASEOSA 400ML', descripcion: 'Bebida refrescante surtida (Coca-Cola, Postobón, Colombiana)', precio: 4500, stock: 50 },
            { nombre: 'AGUA MINERAL 500ML', descripcion: 'Agua natural pura o con gas', precio: 3500, stock: 40 }
        ];

        const insertStmt = db.prepare('INSERT INTO productos (nombre, descripcion, precio, stock) VALUES (?, ?, ?, ?)');
        for (const p of productosEjemplo) {
            insertStmt.run(p.nombre, p.descripcion, p.precio, p.stock);
        }
        console.log('🍔 [SQLite Local] Catálogo de productos iniciales sembrado exitosamente (8 platos/bebidas).');
    }
}

/**
 * Traduce consultas PostgreSQL comunes a sintaxis compatible con SQLite
 */
export function normalizarSql(sql) {
    if (!sql || typeof sql !== 'string') return sql;

    let s = sql
        // Eliminar type casting de Postgres (ej. ::float, ::int, ::date, ::jsonb)
        .replace(/::[a-zA-Z0-9_]+/g, '')
        // Eliminar cláusulas de zona horaria de Postgres
        .replace(/\s+AT\s+TIME\s+ZONE\s+'[^']+'/gi, '')
        // Convertir TO_CHAR(fecha, 'HH24') a strftime('%H', fecha)
        .replace(/TO_CHAR\s*\(\s*([^,]+)\s*,\s*'HH24'\s*\)/gi, "strftime('%H', $1)")
        // Eliminar FOR UPDATE (bloqueo exclusivo no aplicable a SQLite de esta forma)
        .replace(/\s+FOR\s+UPDATE/gi, '')
        // Convertir parámetros posicionales $1, $2, $3 a ?
        .replace(/\$(\d+)/g, '?');

    return s;
}

/**
 * Ejecuta una consulta sobre la base de datos SQLite con interfaz compatible con pg.query
 */
export async function query(text, params = []) {
    const db = getDatabase();
    const cleanSql = normalizarSql(text);
    const trimmed = cleanSql.trim();
    const upper = trimmed.toUpperCase();

    // Manejo de sentencias de transacción
    if (upper === 'BEGIN' || upper === 'BEGIN TRANSACTION') {
        db.exec('BEGIN');
        return { rows: [], rowCount: 0 };
    }
    if (upper === 'COMMIT') {
        db.exec('COMMIT');
        return { rows: [], rowCount: 0 };
    }
    if (upper === 'ROLLBACK') {
        db.exec('ROLLBACK');
        return { rows: [], rowCount: 0 };
    }

    const isSelect = upper.startsWith('SELECT');
    const hasReturning = upper.includes('RETURNING');

    const stmt = db.prepare(cleanSql);
    const flatParams = Array.isArray(params) ? params : [];

    if (isSelect || hasReturning) {
        const rows = stmt.all(...flatParams);
        return {
            rows: rows.map(r => ({ ...r })), // Copia limpia sin null prototype
            rowCount: rows.length
        };
    } else {
        const result = stmt.run(...flatParams);
        return {
            rows: [],
            rowCount: result.changes,
            lastID: result.lastInsertRowid
        };
    }
}

/**
 * Provee un cliente dedicado para transacciones (BEGIN / COMMIT / ROLLBACK)
 */
export async function getClient() {
    const db = getDatabase();
    return {
        query: async (text, params = []) => {
            return await query(text, params);
        },
        release: () => {
            // En SQLite monohilo no requiere liberar conexiones del pool
        }
    };
}

/**
 * Prueba la conexión e inicializa la base de datos SQLite
 */
export async function testConnection() {
    try {
        const db = getDatabase();
        const test = db.prepare("SELECT datetime('now') as ahora").get();
        console.log(`🚀 [SQLite Local] Base de datos conectada correctamente en ${dbPath} (${test.ahora})`);
        return true;
    } catch (error) {
        console.error('❌ Error al inicializar SQLite local:', error.message);
        return false;
    }
}
