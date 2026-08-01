import { query, getClient } from '../config/db.js';

import {
  crearIncomingPayment,
  crearQuote,
  crearOutgoingGrant,
  continuarGrant,
  crearOutgoingPayment
} from '../services/pagos/flow.js';

function obtenerVariableObligatoria(nombre) {
  const valor = process.env[nombre]?.trim();

  if (!valor) {
    throw new Error(`Falta la variable de entorno obligatoria ${nombre}.`);
  }

  return valor;
}

function quitarSlashFinal(valor) {
  return valor.replace(/\/+$/, '');
}

const BASE_URL = quitarSlashFinal(
  obtenerVariableObligatoria('BASE_URL')
);

const FRONTEND_URL = quitarSlashFinal(
  obtenerVariableObligatoria('FRONTEND_URL')
);

function normalizarPedidoId(valor) {
  const pedidoId = Number(valor);

  if (!Number.isInteger(pedidoId) || pedidoId <= 0) {
    return null;
  }

  return pedidoId;
}

function normalizarRawResponse(valor) {
  if (!valor) {
    return {};
  }

  if (typeof valor === 'string') {
    try {
      const parsed = JSON.parse(valor);

      return parsed && typeof parsed === 'object'
        ? parsed
        : {};
    } catch {
      return {};
    }
  }

  if (typeof valor === 'object' && !Array.isArray(valor)) {
    return valor;
  }

  return {};
}

function construirFinishUri(pedidoId) {
  return (
    `${BASE_URL}/api/pagos/callback` +
    `?pedido_id=${encodeURIComponent(pedidoId)}`
  );
}

function construirRedirectFrontend(estado, pedidoId = null) {
  const parametros = new URLSearchParams({
    estado
  });

  if (pedidoId) {
    parametros.set('pedido_id', String(pedidoId));
  }

  return `${FRONTEND_URL}/#/confirmacion?${parametros.toString()}`;
}

function fechaVigente(fecha) {
  if (!fecha) {
    return true;
  }

  const timestamp = Date.parse(fecha);

  return Number.isFinite(timestamp) && timestamp > Date.now();
}

function sanitizarOutgoingPayment(outgoingPayment) {
  if (!outgoingPayment || typeof outgoingPayment !== 'object') {
    return null;
  }

  return {
    id: outgoingPayment.id ?? null,
    walletAddress: outgoingPayment.walletAddress ?? null,
    quoteId: outgoingPayment.quoteId ?? null,
    receiver: outgoingPayment.receiver ?? null,
    failed: outgoingPayment.failed ?? null,
    createdAt: outgoingPayment.createdAt ?? null,
    receiveAmount: outgoingPayment.receiveAmount ?? null,
    debitAmount: outgoingPayment.debitAmount ?? null,
    sentAmount: outgoingPayment.sentAmount ?? null,
    grantSpentReceiveAmount:
      outgoingPayment.grantSpentReceiveAmount ?? null,
    grantSpentDebitAmount:
      outgoingPayment.grantSpentDebitAmount ?? null
  };
}

function resumirError(error) {
  return {
    code: error?.code ?? 'PAYMENT_ERROR',
    stage: error?.stage ?? null,
    message:
      error?.message ??
      'No fue posible completar el pago.'
  };
}

function registrarErrorSeguro(contexto, error) {
  console.error(`[PAGOS] ${contexto}`, {
    code: error?.code ?? null,
    stage: error?.stage ?? null,
    status: error?.httpStatus ?? null,
    message: error?.message ?? 'Error desconocido'
  });
}

/**
 * POST /api/pagos/iniciar
 *
 * Recibe solamente pedido_id. El monto siempre se obtiene desde la base
 * de datos para impedir que el navegador altere el valor del pedido.
 */
export const iniciarPago = async (req, res) => {
  const pedidoId = normalizarPedidoId(req.body?.pedido_id);

  if (!pedidoId) {
    return res.status(400).json({
      error: 'pedido_id debe ser un número entero válido.'
    });
  }

  try {
    const pedidoResult = await query(
      `SELECT id, total, estado_pago, tipo_pago
       FROM pedidos
       WHERE id = $1`,
      [pedidoId]
    );

    const pedido = pedidoResult.rows[0];

    if (!pedido) {
      return res.status(404).json({
        error: 'Pedido no encontrado.'
      });
    }

    if (pedido.estado_pago === 'pagado') {
      return res.status(409).json({
        error: 'Este pedido ya fue pagado.'
      });
    }

    if (pedido.tipo_pago !== 'Pago en línea') {
      return res.status(409).json({
        error: 'Este pedido no fue creado para pago en línea.'
      });
    }

    if (Number(pedido.total) <= 0) {
      return res.status(400).json({
        error: 'El total del pedido debe ser mayor que cero.'
      });
    }

    /*
     * Evita generar un segundo grant si el usuario hace doble clic.
     * Si el grant anterior sigue vigente, se devuelve el mismo redirect.
     */
    const pendienteResult = await query(
      `SELECT id, raw_response, fecha
       FROM pagos
       WHERE pedido_id = $1
         AND proveedor = 'interledger'
         AND estado = 'pendiente'
       ORDER BY id DESC
       LIMIT 1`,
      [pedidoId]
    );

    const pagoPendiente = pendienteResult.rows[0];

    if (pagoPendiente) {
      const raw = normalizarRawResponse(
        pagoPendiente.raw_response
      );

      const expiracion =
        raw.quoteExpiresAt ??
        raw.incomingExpiresAt ??
        null;

      if (
        raw.redirectUrl &&
        fechaVigente(expiracion)
      ) {
        return res.status(200).json({
          redirectUrl: raw.redirectUrl,
          pago_id: pagoPendiente.id,
          reutilizado: true
        });
      }

      await query(
        `UPDATE pagos
         SET estado = 'rechazado',
             raw_response =
               COALESCE(raw_response, '{}'::jsonb)
               || $2::jsonb
         WHERE id = $1`,
        [
          pagoPendiente.id,
          JSON.stringify({
            expiredAt: new Date().toISOString(),
            expirationReason:
              'Grant o quote anterior expirado'
          })
        ]
      );
    }

    const incomingPayment = await crearIncomingPayment(
      pedido.total
    );

    const quote = await crearQuote(
      incomingPayment.id
    );

    const finishUri = construirFinishUri(pedidoId);

    const outgoingGrant = await crearOutgoingGrant(
      quote.id,
      finishUri
    );

    const redirectUrl = outgoingGrant.interact.redirect;
    const continueAccessToken =
      outgoingGrant.continue.access_token.value;
    const continueUri = outgoingGrant.continue.uri;

    /*
     * Solo almacenamos los campos necesarios.
     * No guardamos el objeto incoming completo porque puede incluir
     * datos técnicos que no necesitamos conservar.
     */
    const rawResponse = {
      incomingPaymentId: incomingPayment.id,
      incomingExpiresAt:
        incomingPayment.expiresAt ?? null,

      quoteId: quote.id,
      quoteExpiresAt: quote.expiresAt ?? null,

      continueUri,
      continueAccessToken,
      redirectUrl,

      finishUri,
      initiatedAt: new Date().toISOString()
    };

    let pagoResult;

    try {
      pagoResult = await query(
        `INSERT INTO pagos (
            pedido_id,
            proveedor,
            referencia_externa,
            monto,
            estado,
            raw_response
         )
         VALUES (
            $1,
            'interledger',
            $2,
            $3,
            'pendiente',
            $4::jsonb
         )
         RETURNING id`,
        [
          pedidoId,
          incomingPayment.id,
          pedido.total,
          JSON.stringify(rawResponse)
        ]
      );
    } catch (error) {
      /*
       * Si existe el índice de un solo pago pendiente y dos solicitudes
       * llegan simultáneamente, reutilizamos el registro ganador.
       */
      if (error?.code === '23505') {
        const existenteResult = await query(
          `SELECT id, raw_response
           FROM pagos
           WHERE pedido_id = $1
             AND estado = 'pendiente'
           ORDER BY id DESC
           LIMIT 1`,
          [pedidoId]
        );

        const existente = existenteResult.rows[0];
        const rawExistente = normalizarRawResponse(
          existente?.raw_response
        );

        if (existente && rawExistente.redirectUrl) {
          return res.status(200).json({
            redirectUrl: rawExistente.redirectUrl,
            pago_id: existente.id,
            reutilizado: true
          });
        }
      }

      throw error;
    }

    return res.status(201).json({
      redirectUrl,
      pago_id: pagoResult.rows[0].id,
      reutilizado: false
    });
  } catch (error) {
    registrarErrorSeguro(
      `No fue posible iniciar el pago del pedido ${pedidoId}`,
      error
    );

    const status =
      error?.code === 'OPEN_PAYMENTS_EXPIRED'
        ? 410
        : error?.name === 'OpenPaymentsFlowError'
          ? 502
          : 500;

    return res.status(status).json({
      error:
        error?.message ??
        'No fue posible iniciar el pago.'
    });
  }
};

/**
 * GET /api/pagos/callback
 *
 * Recibe interact_ref desde el test wallet, continúa el grant y crea
 * el outgoing payment.
 */
export const callbackPago = async (req, res) => {
  const pedidoId = normalizarPedidoId(
    req.query?.pedido_id
  );

  const interactRef =
    typeof req.query?.interact_ref === 'string'
      ? req.query.interact_ref.trim()
      : '';

  if (!pedidoId || !interactRef) {
    return res.redirect(
      302,
      construirRedirectFrontend(
        'fallido',
        pedidoId
      )
    );
  }

  let client;
  let transaccionActiva = false;
  let pago = null;

  try {
    client = await getClient();

    await client.query('BEGIN');
    transaccionActiva = true;

    /*
     * FOR UPDATE evita que dos callbacks procesen el mismo pago
     * simultáneamente.
     */
    const pagoResult = await client.query(
      `SELECT id, pedido_id, monto, estado, raw_response
       FROM pagos
       WHERE pedido_id = $1
         AND proveedor = 'interledger'
         AND estado = 'pendiente'
       ORDER BY id DESC
       LIMIT 1
       FOR UPDATE`,
      [pedidoId]
    );

    pago = pagoResult.rows[0];

    if (!pago) {
      /*
       * Callback repetido: si el pago ya fue aprobado, se devuelve
       * nuevamente la confirmación sin intentar cobrar otra vez.
       */
      const ultimoResult = await client.query(
        `SELECT estado
         FROM pagos
         WHERE pedido_id = $1
           AND proveedor = 'interledger'
         ORDER BY id DESC
         LIMIT 1`,
        [pedidoId]
      );

      const ultimoEstado =
        ultimoResult.rows[0]?.estado;

      await client.query('COMMIT');
      transaccionActiva = false;

      return res.redirect(
        302,
        construirRedirectFrontend(
          ultimoEstado === 'aprobado'
            ? 'pagado'
            : 'fallido',
          pedidoId
        )
      );
    }

    const raw = normalizarRawResponse(
      pago.raw_response
    );

    const {
      quoteId,
      continueUri,
      continueAccessToken
    } = raw;

    if (
      !quoteId ||
      !continueUri ||
      !continueAccessToken
    ) {
      throw new Error(
        'El registro pendiente no contiene los datos necesarios para continuar el grant.'
      );
    }

    const grantFinal = await continuarGrant(
      continueAccessToken,
      continueUri,
      interactRef
    );

    const outgoingPayment =
      await crearOutgoingPayment(
        quoteId,
        grantFinal.access_token.value
      );

    const aprobado =
      outgoingPayment?.failed === false;

    const estadoPago = aprobado
      ? 'aprobado'
      : 'rechazado';

    const estadoPedido = aprobado
      ? 'pagado'
      : 'fallido';

    /*
     * El token de continuación deja de almacenarse al terminar.
     */
    const {
      continueAccessToken: _tokenEliminado,
      ...rawSinToken
    } = raw;

    const rawFinal = {
      ...rawSinToken,
      interactRef,
      completedAt: new Date().toISOString(),
      outgoingPayment:
        sanitizarOutgoingPayment(outgoingPayment)
    };

    await client.query(
      `UPDATE pagos
       SET estado = $1,
           referencia_externa = $2,
           raw_response = $3::jsonb
       WHERE id = $4`,
      [
        estadoPago,
        outgoingPayment?.id ?? null,
        JSON.stringify(rawFinal),
        pago.id
      ]
    );

    await client.query(
      `UPDATE pedidos
       SET estado_pago = $1
       WHERE id = $2`,
      [estadoPedido, pedidoId]
    );

    await client.query('COMMIT');
    transaccionActiva = false;

    return res.redirect(
      302,
      construirRedirectFrontend(
        aprobado ? 'pagado' : 'fallido',
        pedidoId
      )
    );
  } catch (error) {
    registrarErrorSeguro(
      `Falló el callback del pedido ${pedidoId}`,
      error
    );

    if (client && transaccionActiva) {
      try {
        if (pago?.id) {
          const raw = normalizarRawResponse(
            pago.raw_response
          );

          const {
            continueAccessToken: _tokenEliminado,
            ...rawSinToken
          } = raw;

          const rawFallido = {
            ...rawSinToken,
            failedAt: new Date().toISOString(),
            error: resumirError(error)
          };

          await client.query(
            `UPDATE pagos
             SET estado = 'rechazado',
                 raw_response = $1::jsonb
             WHERE id = $2`,
            [
              JSON.stringify(rawFallido),
              pago.id
            ]
          );

          await client.query(
            `UPDATE pedidos
             SET estado_pago = 'fallido'
             WHERE id = $1`,
            [pedidoId]
          );

          await client.query('COMMIT');
        } else {
          await client.query('ROLLBACK');
        }
      } catch (dbError) {
        registrarErrorSeguro(
          'No fue posible registrar el pago fallido',
          dbError
        );

        try {
          await client.query('ROLLBACK');
        } catch {
          // La conexión ya pudo haber cerrado la transacción.
        }
      }
    }

    return res.redirect(
      302,
      construirRedirectFrontend(
        'fallido',
        pedidoId
      )
    );
  } finally {
    client?.release();
  }
};
