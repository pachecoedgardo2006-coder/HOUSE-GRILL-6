import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { createAuthenticatedClient } from '@interledger/open-payments';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// clients.js está en:
// backend/src/services/pagos/clients.js
//
// Subimos cuatro niveles para llegar a la raíz HOUSE-GRILL-6,
// donde está ubicado el archivo .env.
const projectRoot = path.resolve(__dirname, '../../../..');
const envPath = path.join(projectRoot, '.env');

dotenv.config({ path: envPath });

function obtenerVariableObligatoria(nombre) {
  const valor = process.env[nombre]?.trim();

  if (!valor) {
    throw new Error(
      `Falta la variable de entorno obligatoria ${nombre}. ` +
      `Revisa el archivo .env ubicado en la raíz del proyecto.`
    );
  }

  return valor;
}

function validarWalletAddress(nombreVariable) {
  const walletAddress = obtenerVariableObligatoria(nombreVariable);

  if (walletAddress.includes('$')) {
    throw new Error(
      `${nombreVariable} debe ser una URL HTTPS y no un payment pointer con $.`
    );
  }

  let url;

  try {
    url = new URL(walletAddress);
  } catch {
    throw new Error(`${nombreVariable} no contiene una URL válida.`);
  }

  if (url.protocol !== 'https:') {
    throw new Error(`${nombreVariable} debe comenzar con https://`);
  }

  return walletAddress;
}

function resolverRutaLlave(nombreVariable) {
  const rutaConfigurada = obtenerVariableObligatoria(nombreVariable);

  const rutaAbsoluta = path.isAbsolute(rutaConfigurada)
    ? rutaConfigurada
    : path.resolve(projectRoot, rutaConfigurada);

  if (!fs.existsSync(rutaAbsoluta)) {
    throw new Error(
      `No se encontró la llave privada configurada en ${nombreVariable}: ` +
      rutaAbsoluta
    );
  }

  if (!fs.statSync(rutaAbsoluta).isFile()) {
    throw new Error(
      `La ruta configurada en ${nombreVariable} no corresponde a un archivo.`
    );
  }

  return rutaAbsoluta;
}

export const paymentConfig = Object.freeze({
  senderWallet: validarWalletAddress('SENDER_WALLET'),
  senderKeyId: obtenerVariableObligatoria('SENDER_KEY_ID'),
  senderPrivateKeyPath: resolverRutaLlave('PRIVATE_SENDER_KEY_PATH'),

  receiverWallet: validarWalletAddress('RECEIVER_WALLET'),
  receiverKeyId: obtenerVariableObligatoria('RECEIVER_KEY_ID'),
  receiverPrivateKeyPath: resolverRutaLlave('PRIVATE_RECEIVER_KEY_PATH')
});

let senderClientPromise;
let receiverClientPromise;

/**
 * Devuelve el cliente autenticado de la wallet emisora.
 * Se crea una sola vez y se reutiliza durante la ejecución del backend.
 */
export function getSenderClient() {
  if (!senderClientPromise) {
    senderClientPromise = createAuthenticatedClient({
      walletAddressUrl: paymentConfig.senderWallet,
      privateKey: paymentConfig.senderPrivateKeyPath,
      keyId: paymentConfig.senderKeyId
    }).catch((error) => {
      // Permite volver a intentar si la inicialización falla.
      senderClientPromise = undefined;

      throw new Error(
        `No fue posible inicializar el cliente sender de Open Payments: ${error.message}`,
        { cause: error }
      );
    });
  }

  return senderClientPromise;
}

/**
 * Devuelve el cliente autenticado de la wallet receptora.
 * Se crea una sola vez y se reutiliza durante la ejecución del backend.
 */
export function getReceiverClient() {
  if (!receiverClientPromise) {
    receiverClientPromise = createAuthenticatedClient({
      walletAddressUrl: paymentConfig.receiverWallet,
      privateKey: paymentConfig.receiverPrivateKeyPath,
      keyId: paymentConfig.receiverKeyId
    }).catch((error) => {
      receiverClientPromise = undefined;

      throw new Error(
        `No fue posible inicializar el cliente receiver de Open Payments: ${error.message}`,
        { cause: error }
      );
    });
  }

  return receiverClientPromise;
}
