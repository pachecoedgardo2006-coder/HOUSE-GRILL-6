import { Router } from 'express';
import { listarProductosPublico } from '../controllers/productos.controller.js';
import { crearPedidoUsuario } from '../controllers/pedidos.controller.js';

const router = Router();

// Rutas públicas consumidas por la app de cliente final (sin verificarToken)
router.get('/productos', listarProductosPublico);
router.post('/pedidos/usuario', crearPedidoUsuario);

export default router;