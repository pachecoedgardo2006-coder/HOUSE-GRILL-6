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
            class="pointer-events-auto fixed bottom-6 right-6 btn-purple-primary h-14 w-14 rounded-2xl shadow-xl shadow-purple-950/50 flex items-center justify-center text-xl transition-all hover:scale-105 active:scale-95 cursor-pointer z-40 border border-purple-400/30">
            🛒
            <span id="badge-carrito" class="flex absolute -top-2 -right-2 bg-linear-to-r from-purple-500 to-indigo-500 text-white text-[10px] font-black rounded-full h-5 w-5 items-center justify-center shadow-lg border border-white/20"></span>
        </button>

        <aside id="panel-carrito"
            class="pointer-events-auto fixed top-0 right-0 h-full w-full sm:w-96 glass-panel border-l border-white/10 shadow-2xl translate-x-full transition-transform duration-300 z-50 flex flex-col backdrop-blur-2xl">
            <div class="p-5 border-b border-white/10 flex items-center justify-between">
                <div class="flex items-center gap-2">
                    <span class="text-base">🛒</span>
                    <h2 class="text-sm font-extrabold text-white uppercase tracking-widest">Tu Carrito</h2>
                </div>
                <button id="btn-cerrar-carrito" type="button" class="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-sm font-bold transition-all cursor-pointer flex items-center justify-center border border-white/10">✕</button>
            </div>
            <div id="lista-carrito" class="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3"></div>
            <div class="p-5 border-t border-white/10 space-y-4 bg-black/20">
                <div class="flex justify-between items-center text-sm">
                    <span class="font-bold text-slate-400 uppercase tracking-wider text-xs">Total a pagar:</span>
                    <span id="total-carrito" class="text-2xl font-black text-transparent bg-clip-text bg-linear-to-r from-purple-200 via-purple-300 to-white">$0.00</span>
                </div>
                <button id="btn-ir-checkout" type="button"
                    class="w-full btn-purple-primary py-3.5 text-xs font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-purple-900/30">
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
                <div class="text-center py-12 text-slate-500 space-y-2">
                    <div class="text-3xl opacity-50">🛍️</div>
                    <p class="text-xs uppercase font-bold tracking-widest">Tu carrito está vacío</p>
                </div>
            `;
        } else {
            items.forEach((item) => {
                const fila = document.createElement('div');
                fila.className = 'glass-card border border-white/10 p-3.5 rounded-2xl flex items-center justify-between gap-3 hover:border-purple-500/30 transition-all';
                fila.innerHTML = `
                    <div class="min-w-0 flex-1">
                        <p class="text-xs font-bold text-white uppercase truncate">${item.nombre}</p>
                        <p class="text-[11px] text-purple-300 font-semibold">$${item.precio.toFixed(2)} c/u</p>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <button data-accion="restar" class="h-7 w-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white font-black text-xs transition-colors cursor-pointer flex items-center justify-center">−</button>
                        <span class="w-6 text-center text-xs font-mono font-bold text-purple-200">${item.cantidad}</span>
                        <button data-accion="sumar" class="h-7 w-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white font-black text-xs transition-colors cursor-pointer flex items-center justify-center">+</button>
                        <button data-accion="eliminar" class="ml-1 text-slate-500 hover:text-rose-400 text-xs font-bold transition-colors cursor-pointer p-1">✕</button>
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

    suscribir(render);
    render();

    return wrapper;
}