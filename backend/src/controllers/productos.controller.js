import { query } from '../config/db.js';

// Endpoint público (sin JWT) para la app de cliente final.
// Solo expone productos con stock disponible; reutiliza el pool de db.js.
export const listarProductosPublico = async (req, res) => {
    try {
        const resultado = await query(
            'SELECT id, nombre, descripcion, precio, stock FROM productos WHERE stock > 0 ORDER BY nombre ASC'
        );
        res.json(resultado.rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener productos: ' + error.message });
    }
};