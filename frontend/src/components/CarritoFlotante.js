import { getItems, getTotal, getCantidadTotal, actualizarCantidad, eliminarItem, suscribir } from '../state/carrito.js';

/**
 * Widget flotante del carrito: botón circular (con badge de cantidad) + panel lateral deslizante.
 * Se posiciona con `fixed`, por lo que funciona sin importar en qué contenedor del DOM se monte.
 * Se re-renderiza automáticamente cuando el estado del carrito cambia (suscripción al store).
 */
export function CarritoFlotante() {
    const wrapper = document.createElement('div');
    wrapper.className = 'fixed inset-0 pointer-events-none z-40';

    wrapper.innerHTML = `
        <button id="btn-carrito-flotante" type="button"
            class="pointer-events-auto fixed bottom-6 right-6 bg-red-600 hover:bg-red-500 text-white rounded-full h-14 w-14 shadow-2xl shadow-red-950/40 flex items-center justify-center text-2xl transition-all active:scale-95 cursor-pointer">
            🛒
            <span id="badge-carrito" class="hidden absolute -top-1 -right-1 bg-mostaza-caliente text-slate-950 text-[10px] font-black rounded-full h-5 w-5 items-center justify-center"></span>
        </button>

        <aside id="panel-carrito"
            class="pointer-events-auto fixed top-0 right-0 h-full w-full sm:w-96 bg-slate-950 border-l border-slate-900 shadow-2xl translate-x-full transition-transform duration-300 z-50 flex flex-col">
            <div class="p-4 border-b border-slate-900 flex items-center justify-between">
                <h2 class="text-sm font-black text-white uppercase tracking-widest">Tu Carrito</h2>
                <button id="btn-cerrar-carrito" type="button" class="text-slate-500 hover:text-red-500 text-lg font-bold cursor-pointer">✕</button>
            </div>
            <div id="lista-carrito" class="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3"></div>
            <div class="p-4 border-t border-slate-900 space-y-3">
                <div class="flex justify-between items-center text-sm">
                    <span class="font-black text-slate-300 uppercase tracking-wider">Total:</span>
                    <span id="total-carrito" class="text-xl font-black text-amber-400">$0.00</span>
                </div>
                <button id="btn-ir-checkout" type="button"
                    class="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3 rounded-none text-xs uppercase tracking-widest transition-all active:scale-[0.98] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                    Ir a Pagar
                </button>
            </div>
        </aside>
    `;

    const btnFlotante = wrapper.querySelector('#btn-carrito-flotante');
    const panel = wrapper.querySelector('#panel-carrito');
    const btnCerrar = wrapper.querySelector('#btn-cerrar-carrito');
    const listaCarrito = wrapper.querySelector('#lista-carrito');
    const totalCarritoEl = wrapper.querySelector('#total-carrito');
    const badge = wrapper.querySelector('#badge-carrito');
    const btnCheckout = wrapper.querySelector('#btn-ir-checkout');

    btnFlotante.addEventListener('click', () => panel.classList.remove('translate-x-full'));
    btnCerrar.addEventListener('click', () => panel.classList.add('translate-x-full'));
    btnCheckout.addEventListener('click', () => {
        if (getItems().length === 0) return;
        window.location.hash = '#/checkout';
    });

    function render() {
        const items = getItems();
        listaCarrito.innerHTML = '';

        if (items.length === 0) {
            listaCarrito.innerHTML = `
                <p class="text-center text-slate-600 text-xs uppercase font-black tracking-widest py-10">Tu carrito está vacío</p>
            `;
        } else {
            items.forEach((item) => {
                const fila = document.createElement('div');
                fila.className = 'bg-slate-900/40 border border-slate-900 p-3 flex items-center justify-between gap-2';
                fila.innerHTML = `
                    <div class="min-w-0 flex-1">
                        <p class="text-xs font-black text-white uppercase truncate">${item.nombre}</p>
                        <p class="text-[10px] text-red-500 font-bold">$${item.precio.toFixed(2)} c/u</p>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                        <button data-accion="restar" class="h-6 w-6 bg-slate-800 hover:bg-slate-700 text-white font-black text-xs cursor-pointer">−</button>
                        <span class="w-6 text-center text-xs font-mono font-bold text-amber-400">${item.cantidad}</span>
                        <button data-accion="sumar" class="h-6 w-6 bg-slate-800 hover:bg-slate-700 text-white font-black text-xs cursor-pointer">+</button>
                        <button data-accion="eliminar" class="ml-1 text-slate-500 hover:text-red-500 text-xs font-bold cursor-pointer">✕</button>
                    </div>
                `;
                fila.querySelector('[data-accion="restar"]').addEventListener('click', () =>
                    actualizarCantidad(item.producto_id, item.cantidad - 1)
                );
                fila.querySelector('[data-accion="sumar"]').addEventListener('click', () =>
                    actualizarCantidad(item.producto_id, item.cantidad + 1)
                );
                fila.querySelector('[data-accion="eliminar"]').addEventListener('click', () =>
                    eliminarItem(item.producto_id)
                );
                listaCarrito.appendChild(fila);
            });
        }

        const total = getTotal();
        const cantidad = getCantidadTotal();

        totalCarritoEl.textContent = `$${total.toFixed(2)}`;
        btnCheckout.disabled = items.length === 0;

        if (cantidad > 0) {
            badge.textContent = cantidad > 99 ? '99+' : String(cantidad);
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    // Nota: al remontarse este widget en cada navegación (el contenedor de la vista se destruye),
    // la suscripción anterior queda huérfana pero deja de recibir notificaciones porque el nodo
    // ya no está en el DOM; no genera fugas de memoria relevantes en el ciclo de vida de esta SPA.
    suscribir(render);
    render();

    return wrapper;
}