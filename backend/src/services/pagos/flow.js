import { v4 as uuidv4 } from 'uuid';
import {
  isFinalizedGrantWithAccessToken,
  isPendingGrant
} from '@interledger/open-payments';

import {
  getSenderClient,
  getReceiverClient,
  paymentConfig
} from './clients.js';

/*
 * Tiempo de vigencia del incoming payment.
 * Puede configurarse con OPEN_PAYMENTS_EXPIRY_MINUTES.
 */
const expiryMinutesRaw = Number(
  process.env.OPEN_PAYMENTS_EXPIRY_MINUTES ?? 10
);

const incomingExpiryMinutes =
  Number.isInteger(expiryMinutesRaw) &&
  expiryMinutesRaw >= 1 &&
  expiryMinutesRaw <= 60
    ? expiryMinutesRaw
    : 10;

let senderWalletPromise;
let receiverWalletPromise;

/**
 * Obtiene y reutiliza la información pública de la wallet emisora.
 */
async function obtenerSenderWallet() {
  if (!senderWalletPromise) {
    senderWalletPromise = (async () => {
      const client = await getSenderClient();

      return client.walletAddress.get({
        url: paymentConfig.senderWallet
      });
    })().catch((error) => {
      senderWalletPromise = undefined;
      throw error;
    });
  }

  return senderWalletPromise;
}

/**
 * Obtiene y reutiliza la información pública de la wallet receptora.
 */
async function obtenerReceiverWallet() {
  if (!receiverWalletPromise) {
    receiverWalletPromise = (async () => {
      const client = await getReceiverClient();

      return client.walletAddress.get({
        url: paymentConfig.receiverWallet
      });
    })().catch((error) => {
      receiverWalletPromise = undefined;
      throw error;
    });
  }

  return receiverWalletPromise;
}

/**
 * Convierte el valor almacenado en pedidos.total a unidades mínimas.
 *
 * Ejemplo con assetScale 2:
 * 12500.50 -> "1250050"
 *
 * Se utiliza BigInt para evitar errores de precisión de JavaScript.
 */
function convertirMontoAUnidadesMenores(monto, assetScale) {
  const montoNormalizado = String(monto).trim();

  if (!/^\d+(?:\.\d+)?$/.test(montoNormalizado)) {
    throw new Error('El monto del pedido no tiene un formato numérico válido.');
  }

  if (!Number.isInteger(assetScale) || assetScale < 0) {
    throw new Error('La wallet receptora tiene un assetScale inválido.');
  }

  const [parteEntera, parteDecimalOriginal = ''] =
    montoNormalizado.split('.');

  /*
   * Permitir decimales adicionales únicamente cuando sean ceros.
   * Evita redondear dinero silenciosamente.
   */
  if (
    parteDecimalOriginal.length > assetScale &&
    /[1-9]/.test(parteDecimalOriginal.slice(assetScale))
  ) {
    throw new Error(
      `El monto tiene más decimales de los permitidos por la wallet ` +
      `(assetScale ${assetScale}).`
    );
  }

  const parteDecimal = parteDecimalOriginal
    .slice(0, assetScale)
    .padEnd(assetScale, '0');

  const multiplicador = 10n ** BigInt(assetScale);

  const unidadesEnteras = BigInt(parteEntera) * multiplicador;
  const unidadesDecimales = parteDecimal
    ? BigInt(parteDecimal)
    : 0n;

  const unidadesMenores = unidadesEnteras + unidadesDecimales;

  if (unidadesMenores <= 0n) {
    throw new Error('El monto del pedido debe ser mayor que cero.');
  }

  return unidadesMenores.toString();
}

function validarTextoObligatorio(valor, nombre) {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw new Error(`${nombre} es obligatorio.`);
  }

  return valor.trim();
}

function validarResourceUrl(valor, nombre) {
  const valorValidado = validarTextoObligatorio(valor, nombre);

  try {
    const url = new URL(valorValidado);

    if (url.protocol !== 'https:') {
      throw new Error();
    }
  } catch {
    throw new Error(`${nombre} no contiene una URL HTTPS válida.`);
  }

  return valorValidado;
}

function validarFinishUri(valor) {
  const finishUri = validarTextoObligatorio(valor, 'finishUri');

  let url;

  try {
    url = new URL(finishUri);
  } catch {
    throw new Error('finishUri no contiene una URL válida.');
  }

  const esLocal =
    url.hostname === 'localhost' ||
    url.hostname === '127.0.0.1';

  if (url.protocol !== 'https:' && !(esLocal && url.protocol === 'http:')) {
    throw new Error(
      'finishUri debe utilizar HTTPS, excepto durante pruebas locales.'
    );
  }

  return finishUri;
}

function obtenerHttpStatus(error) {
  return (
    error?.status ??
    error?.statusCode ??
    error?.response?.status ??
    error?.response?.statusCode ??
    null
  );
}

function pareceErrorDeExpiracion(error) {
  const status = obtenerHttpStatus(error);
  const mensaje = String(error?.message ?? '');

  return (
    status === 404 ||
    status === 410 ||
    /expired|expiration|expiró|expirado|grant.*invalid|quote.*invalid/i.test(
      mensaje
    )
  );
}

/**
 * Envuelve errores del SDK sin revelar access tokens, llaves ni respuestas
 * completas del proveedor.
 */
function crearErrorOpenPayments(etapa, error) {
  const status = obtenerHttpStatus(error);

  const mensajePublico = pareceErrorDeExpiracion(error)
    ? 'La autorización de pago expiró o ya no es válida. Inicia el pago nuevamente.'
    : `Open Payments no pudo completar la etapa "${etapa}".`;

  const wrappedError = new Error(mensajePublico, {
    cause: error
  });

  wrappedError.name = 'OpenPaymentsFlowError';
  wrappedError.code = pareceErrorDeExpiracion(error)
    ? 'OPEN_PAYMENTS_EXPIRED'
    : 'OPEN_PAYMENTS_FLOW_ERROR';
  wrappedError.stage = etapa;
  wrappedError.httpStatus = status;

  return wrappedError;
}

/**
 * Wallet receptora:
 * grant de incoming payment -> creación del incoming payment.
 */
export async function crearIncomingPayment(monto) {
  try {
    const receiverClient = await getReceiverClient();
    const receiverWallet = await obtenerReceiverWallet();

    const grant = await receiverClient.grant.request(
      {
        url: receiverWallet.authServer
      },
      {
        access_token: {
          access: [
            {
              type: 'incoming-payment',
              actions: [
                'list',
                'read',
                'read-all',
                'complete',
                'create'
              ]
            }
          ]
        }
      }
    );

    if (!isFinalizedGrantWithAccessToken(grant)) {
      throw new Error(
        'El servidor de autorización no entregó un grant finalizado para incoming payment.'
      );
    }

    const value = convertirMontoAUnidadesMenores(
      monto,
      receiverWallet.assetScale
    );

    const expiresAt = new Date(
      Date.now() + incomingExpiryMinutes * 60_000
    ).toISOString();

    return await receiverClient.incomingPayment.create(
      {
        url: receiverWallet.resourceServer,
        accessToken: grant.access_token.value
      },
      {
        walletAddress: paymentConfig.receiverWallet,
        incomingAmount: {
          value,
          assetCode: receiverWallet.assetCode,
          assetScale: receiverWallet.assetScale
        },
        expiresAt
      }
    );
  } catch (error) {
    if (error?.name === 'OpenPaymentsFlowError') {
      throw error;
    }

    throw crearErrorOpenPayments('crear incoming payment', error);
  }
}

/**
 * Wallet emisora:
 * grant de quote -> creación del quote asociado al incoming payment.
 */
export async function crearQuote(incomingPaymentId) {
  try {
    const incomingId = validarResourceUrl(
      incomingPaymentId,
      'incomingPaymentId'
    );

    const senderClient = await getSenderClient();
    const senderWallet = await obtenerSenderWallet();

    const grant = await senderClient.grant.request(
      {
        url: senderWallet.authServer
      },
      {
        access_token: {
          access: [
            {
              type: 'quote',
              actions: ['read', 'read-all', 'create']
            }
          ]
        }
      }
    );

    if (!isFinalizedGrantWithAccessToken(grant)) {
      throw new Error(
        'El servidor de autorización no entregó un grant finalizado para quote.'
      );
    }

    return await senderClient.quote.create(
      {
        url: senderWallet.resourceServer,
        accessToken: grant.access_token.value
      },
      {
        method: 'ilp',
        walletAddress: paymentConfig.senderWallet,
        receiver: incomingId
      }
    );
  } catch (error) {
    if (error?.name === 'OpenPaymentsFlowError') {
      throw error;
    }

    throw crearErrorOpenPayments('crear quote', error);
  }
}

/**
 * Solicita el grant interactivo para autorizar el outgoing payment.
 *
 * Retorna:
 * - grant.interact.redirect
 * - grant.continue.access_token.value
 * - grant.continue.uri
 */
export async function crearOutgoingGrant(quoteId, finishUri) {
  try {
    const quoteUrl = validarResourceUrl(quoteId, 'quoteId');
    const callbackUrl = validarFinishUri(finishUri);

    const senderClient = await getSenderClient();
    const senderWallet = await obtenerSenderWallet();

    const grant = await senderClient.grant.request(
      {
        url: senderWallet.authServer
      },
      {
        access_token: {
          access: [
            {
              identifier: senderWallet.id,
              type: 'outgoing-payment',
              actions: [
                'list',
                'list-all',
                'read',
                'read-all',
                'create'
              ],
              limits: {
                quoteId: quoteUrl
              }
            }
          ]
        },
        interact: {
          start: ['redirect'],
          finish: {
            method: 'redirect',
            uri: callbackUrl,
            nonce: uuidv4()
          }
        }
      }
    );

    if (!isPendingGrant(grant)) {
      throw new Error(
        'El servidor de autorización no entregó un grant interactivo pendiente.'
      );
    }

    if (
      !grant.interact?.redirect ||
      !grant.continue?.access_token?.value ||
      !grant.continue?.uri
    ) {
      throw new Error(
        'La respuesta del grant interactivo está incompleta.'
      );
    }

    return grant;
  } catch (error) {
    if (error?.name === 'OpenPaymentsFlowError') {
      throw error;
    }

    throw crearErrorOpenPayments(
      'solicitar autorización del pago',
      error
    );
  }
}

/**
 * Continúa el grant después de recibir interact_ref en el callback.
 */
export async function continuarGrant(
  accessToken,
  url,
  interactRef
) {
  try {
    const continueAccessToken = validarTextoObligatorio(
      accessToken,
      'continueAccessToken'
    );

    const continueUrl = validarResourceUrl(
      url,
      'continueUri'
    );

    const interactionReference = validarTextoObligatorio(
      interactRef,
      'interact_ref'
    );

    const senderClient = await getSenderClient();

    const grant = await senderClient.grant.continue(
      {
        accessToken: continueAccessToken,
        url: continueUrl
      },
      {
        interact_ref: interactionReference
      }
    );

    if (!isFinalizedGrantWithAccessToken(grant)) {
      throw new Error(
        'La autorización no fue finalizada o no entregó un access token.'
      );
    }

    return grant;
  } catch (error) {
    if (error?.name === 'OpenPaymentsFlowError') {
      throw error;
    }

    throw crearErrorOpenPayments(
      'continuar autorización del pago',
      error
    );
  }
}

/**
 * Crea el outgoing payment utilizando el access token obtenido al
 * continuar el grant.
 */
export async function crearOutgoingPayment(
  quoteId,
  outgoingAccessToken
) {
  try {
    const quoteUrl = validarResourceUrl(quoteId, 'quoteId');

    const accessToken = validarTextoObligatorio(
      outgoingAccessToken,
      'outgoingAccessToken'
    );

    const senderClient = await getSenderClient();
    const senderWallet = await obtenerSenderWallet();

    return await senderClient.outgoingPayment.create(
      {
        url: senderWallet.resourceServer,
        accessToken
      },
      {
        walletAddress: paymentConfig.senderWallet,
        quoteId: quoteUrl
      }
    );
  } catch (error) {
    if (error?.name === 'OpenPaymentsFlowError') {
      throw error;
    }

    throw crearErrorOpenPayments(
      'crear outgoing payment',
      error
    );
  }
}
