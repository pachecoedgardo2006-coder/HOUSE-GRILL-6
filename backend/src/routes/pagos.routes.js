import { Router } from 'express';

import {
  iniciarPago,
  callbackPago
} from '../controllers/pagos.controller.js';

const router = Router();

/*
 * Rutas públicas:
 * el cliente todavía no tiene JWT cuando realiza el pago.
 */
router.post('/iniciar', iniciarPago);
router.get('/callback', callbackPago);

export default router;
