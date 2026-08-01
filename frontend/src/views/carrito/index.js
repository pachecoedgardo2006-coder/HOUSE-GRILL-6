import { PublicHeader } from '../../components/PublicHeader.js';
import { getItems, getTotal, actualizarCantidad, eliminarItem, suscribir } from '../../state/carrito.js';

export async function renderCarrito() {
    const container = document.createElement('div');
    container.className = 'min-h-screen bg-slate-950';
    container.appendChild(PublicHeader({ activo: 'carrito' }));

    const main = document.createElement('main');
    main.className = 'max-w-3xl mx-auto px-4 py-8 space-y-6';
    main.innerHTML = `
        <header class="border-b border-slate-900 pb-4">
            <h1 class="text-3xl font-black tracking-tighter text-white uppercase">Tu Carrito</h1>
        </header>
        <div id="lista-items" class="space-y-3"></div>
        <div id="pie-carrito" class="border-t border-slate-900 pt-4 space-y-3">
            <div class="flex justify-between items-center">
                <span class="font-black text-slate-300 uppercase tracking-wider">Total:</span>
                <span id="total-carrito" class="text-2xl font-black text-amber-400">$0.00</span>
            </div>
            <button id="btn-checkout" type="button"
                class="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3 rounded-none text-xs uppercase tracking-widest transition-all active:scale-[0.98] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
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
                <div class="text-center py-16 border-2 border-dashed border-slate-900 text-slate-600 text-xs uppercase font-black tracking-widest">
                    Tu carrito está vacío. <a href="#/menu" class="text-red-500 hover:underline">Ver el menú</a>
                </div>
            `;
            return;
        }

        piePagina.classList.remove('hidden');

        items.forEach((item) => {
            const fila = document.createElement('div');
            fila.className = 'bg-slate-900/40 border border-slate-900 p-4 flex items-center justify-between gap-3';
            fila.innerHTML = `
                <div class="min-w-0 flex-1">
                    <p class="text-sm font-black text-white uppercase truncate">${item.nombre}</p>
                    <p class="text-xs text-red-500 font-bold">$${item.precio.toFixed(2)} c/u</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <button data-accion="restar" class="h-8 w-8 bg-slate-800 hover:bg-slate-700 text-white font-black cursor-pointer">−</button>
                    <span class="w-8 text-center font-mono font-bold text-amber-400">${item.cantidad}</span>
                    <button data-accion="sumar" class="h-8 w-8 bg-slate-800 hover:bg-slate-700 text-white font-black cursor-pointer">+</button>
                    <button data-accion="eliminar" class="ml-2 text-slate-500 hover:text-red-500 font-bold cursor-pointer">✕</button>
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