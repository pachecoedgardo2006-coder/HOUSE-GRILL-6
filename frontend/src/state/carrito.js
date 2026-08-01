// Estado en memoria del carrito de compras del cliente final.
// Deliberadamente NO usa localStorage/sessionStorage: vive solo mientras dura la sesión de navegación (SPA).
// Al ser un módulo ES, es un singleton: todas las vistas que lo importan comparten la misma instancia.

let items = []; // [{ producto_id, nombre, precio, cantidad, stock }]
let listeners = [];

function notificar() {
    listeners.forEach((fn) => fn());
}

/**
 * Suscribe una función a los cambios del carrito (para refrescar UI reactivamente).
 * Devuelve una función para desuscribirse.
 */
export function suscribir(fn) {
    listeners.push(fn);
    return () => {
        listeners = listeners.filter((l) => l !== fn);
    };
}

export function getItems() {
    return items;
}

export function getTotal() {
    return items.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
}

export function getCantidadTotal() {
    return items.reduce((acc, item) => acc + item.cantidad, 0);
}

/**
 * Agrega un producto (shape del backend: { id, nombre, precio, stock, ... }).
 * Si ya existe en el carrito, incrementa la cantidad respetando el stock disponible.
 */
export function agregarItem(producto) {
    const stockDisponible = producto.stock ?? Infinity;
    const existente = items.find((i) => i.producto_id === producto.id);

    if (existente) {
        if (existente.cantidad < stockDisponible) {
            existente.cantidad++;
        }
    } else {
        if (stockDisponible <= 0) return;
        items.push({
            producto_id: producto.id,
            nombre: producto.nombre,
            precio: Number(producto.precio),
            cantidad: 1,
            stock: stockDisponible,
        });
    }
    notificar();
}

/**
 * Fija la cantidad de un item. Si la nueva cantidad es <= 0, lo elimina.
 * Respeta el stock máximo registrado al momento de agregarlo.
 */
export function actualizarCantidad(producto_id, nuevaCantidad) {
    const item = items.find((i) => i.producto_id === producto_id);
    if (!item) return;

    if (nuevaCantidad <= 0) {
        eliminarItem(producto_id);
        return;
    }

    if (item.stock !== undefined && nuevaCantidad > item.stock) {
        nuevaCantidad = item.stock;
    }

    item.cantidad = nuevaCantidad;
    notificar();
}

export function eliminarItem(producto_id) {
    items = items.filter((i) => i.producto_id !== producto_id);
    notificar();
}

export function vaciarCarrito() {
    items = [];
    notificar();
}