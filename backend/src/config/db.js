import pkg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import * as sqliteAdapter from './sqlite.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Sube desde src/config hasta la raíz absoluta de HOUSE-GRILL-6
const envPath = path.resolve(__dirname, '../../../.env');
dotenv.config({ path: envPath });

const { Pool } = pkg;

// Determinamos si se debe usar SQLite local o Supabase en la nube
const usarSqlite = process.env.USE_SQLITE === 'true' || 
                   process.env.DB_DRIVER === 'sqlite' || 
                   !process.env.DATABASE_URL;

let pool = null;

if (usarSqlite) {
  console.log('📦 [DB Config] Modo Local activado: usando motor SQLite (sin dependencias en la nube)');
} else {
  const connectionString = process.env.DATABASE_URL;
  console.log('☁️ [DB Config] Modo Cloud activado: conectando a Supabase / PostgreSQL');
  console.log("URL de conexión detectada:", connectionString.replace(/:[^:@]+@/, ':***@'));

  pool = new Pool({
    connectionString: connectionString,
    ssl: {
      rejectUnauthorized: false
    }
  });
}

// Función para probar la conexión explícitamente al arranque
export async function testConnection() {
  if (usarSqlite) {
    return await sqliteAdapter.testConnection();
  }

  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    console.log('🚀 Conexión exitosa a Supabase en el arranque:', result.rows[0].now);
    return true;
  } catch (err) {
    console.error('❌ Error crítico al conectar con Supabase en el arranque:', err.message);
    return false;
  }
}

export async function query(text, params) {
  if (usarSqlite) {
    return await sqliteAdapter.query(text, params);
  }

  const client = await pool.connect();
  try {
    const res = await client.query(text, params);
    return res;
  } finally {
    client.release();
  }
}

export async function getClient() {
  if (usarSqlite) {
    return await sqliteAdapter.getClient();
  }

  const client = await pool.connect();
  return client;
}