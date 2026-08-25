import { PublicHeader } from '../../components/PublicHeader.js';
import { getItems, getTotal, actualizarCantidad, eliminarItem, suscribir } from '../../state/carrito.js';

export async function renderCarrito() {
    const container = document.createElement('div');
    container.className = 'min-h-screen relative z-10';
    container.appendChild(PublicHeader({ activo: 'carrito' }));

    const main = document.createElement('main');
    main.className = 'max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6';
    main.innerHTML = `
        <header class="glass-panel p-6 md:p-8 rounded-3xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
            <div class="absolute -right-10 -bottom-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div>
                <span class="px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-purple-300 bg-purple-500/10 border border-purple-500/20 rounded-full inline-block mb-2">Tu Pedido</span>
                <h1 class="text-3xl md:text-4xl font-extrabold tracking-tight text-transparent uppercase bg-linear-to-r from-white via-slate-100 to-purple-200 bg-clip-text">Tu Carrito</h1>
                <p class="text-xs md:text-sm text-slate-400 mt-1 font-medium">
                    Revisa tus productos seleccionados antes de confirmar la orden.
                </p>
            </div>
            <div class="flex items-center gap-3">
                <a href="#/menu" class="glass-panel px-4 py-2 rounded-2xl flex items-center gap-2 border border-white/10 text-xs font-semibold text-purple-300 hover:text-white hover:border-purple-500/30 transition-all">
                    <span>←</span> Seguir pidiendo
                </a>
            </div>
        </header>

        <div id="lista-items" class="space-y-3"></div>

        <div id="pie-carrito" class="glass-panel p-6 rounded-3xl border border-white/10 space-y-5">
            <div class="flex justify-between items-center pb-2 border-b border-white/10">
                <span class="font-bold text-slate-300 uppercase tracking-wider text-xs">Total del Pedido:</span>
                <span id="total-carrito" class="text-2xl font-black text-transparent bg-clip-text bg-linear-to-r from-purple-200 via-purple-300 to-white">$0.00</span>
            </div>
            <button id="btn-checkout" type="button"
                class="w-full btn-purple-primary py-4 text-xs font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-purple-900/40">
                Ir a Pagar
            </button>
        </div>
    `;
    container.appendChild(main);

    const lista = main.querySelector('#lista-items');
    const piePagina = main.querySelector('#pie-carrito');
    const totalEl = main.querySelector('#total-carrito');
    const btnCheckout = main.querySelector('#btn-checkout');

    function render() {
        const items = getItems();
        lista.innerHTML = '';

        if (items.length === 0) {
            piePagina.classList.add('hidden');
            lista.innerHTML = `
                <div class="glass-panel text-center py-16 rounded-3xl border border-dashed border-white/10 text-slate-400 text-xs uppercase font-bold tracking-widest space-y-3">
                    <svg class="w-12 h-12 mx-auto text-slate-500/50" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>
                    <p>Tu carrito está vacío.</p>
                    <a href="#/menu" class="inline-block mt-2 text-purple-300 hover:text-purple-200 underline font-semibold normal-case text-sm">
                        Explorar el menú y agregar productos
                    </a>
                </div>
            `;
            return;
        }

        piePagina.classList.remove('hidden');

        items.forEach((item) => {
            const fila = document.createElement('div');
            fila.className = 'glass-card border border-white/10 p-4 rounded-2xl flex items-center justify-between gap-4 hover:border-purple-500/30 transition-all';
            fila.innerHTML = `
                <div class="min-w-0 flex-1">
                    <p class="text-sm font-bold text-white uppercase tracking-tight truncate">${item.nombre}</p>
                    <p class="text-xs text-purple-300 font-semibold mt-0.5">$${item.precio.toFixed(2)} c/u</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <button data-accion="restar" class="h-8 w-8 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-black text-xs transition-colors cursor-pointer flex items-center justify-center">−</button>
                    <span class="w-8 text-center font-mono font-bold text-purple-200 text-sm">${item.cantidad}</span>
                    <button data-accion="sumar" class="h-8 w-8 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-black text-xs transition-colors cursor-pointer flex items-center justify-center">+</button>
                    <button data-accion="eliminar" class="ml-2 text-slate-500 hover:text-rose-400 font-bold transition-colors cursor-pointer p-1 text-sm" title="Eliminar del carrito">✕</button>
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
            lista.appendChild(fila);
        });

        totalEl.textContent = `$${getTotal().toFixed(2)}`;
        btnCheckout.disabled = items.length === 0;
    }

    btnCheckout.addEventListener('click', () => {
        if (getItems().length === 0) return;
        window.location.hash = '#/checkout';
    });

    suscribir(render);
    render();

    return container;
}