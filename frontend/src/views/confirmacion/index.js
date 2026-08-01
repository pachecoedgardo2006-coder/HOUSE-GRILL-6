import { PublicHeader } from '../../components/PublicHeader.js';

export async function renderConfirmacion() {
    const container = document.createElement('div');
    container.className = 'min-h-screen bg-slate-950';
    container.appendChild(PublicHeader());

    // Router basado en hash: el query string queda DESPUÉS del hash,
    // ej. "#/confirmacion?estado=pagado" -> no está en window.location.search.
    const queryString = window.location.hash.split('?')[1] || '';
    const params = new URLSearchParams(queryString);
    const estado = params.get('estado');

    const main = document.createElement('main');
    main.className = 'max-w-lg mx-auto px-4 py-20 text-center';

    if (estado === 'pagado') {
        main.innerHTML = `
            <div class="text-5xl mb-4">🔥</div>
            <h1 class="text-2xl font-black text-white uppercase tracking-tighter">¡Pedido Confirmado!</h1>
            <p class="text-sm text-slate-400 mt-3">Tu pago fue exitoso y tu pedido ya está en camino a la parrilla.</p>
            <a href="#/menu"
                class="inline-block mt-8 bg-red-600 hover:bg-red-500 text-white font-black py-3 px-6 rounded-none text-xs uppercase tracking-widest transition-all cursor-pointer">
                Volver al Menú
            </a>
        `;
    } else if (estado === 'fallido') {
        main.innerHTML = `
            <div class="text-5xl mb-4">⚠️</div>
            <h1 class="text-2xl font-black text-red-500 uppercase tracking-tighter">Pago no completado</h1>
            <p class="text-sm text-slate-400 mt-3">Tu pago no pudo procesarse. Puedes intentarlo de nuevo desde tu carrito.</p>
            <a href="#/carrito"
                class="inline-block mt-8 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3 px-6 rounded-none text-xs uppercase tracking-widest transition-all cursor-pointer">
                Volver al Carrito
            </a>
        `;
    } else {
        main.innerHTML = `
            <div class="text-5xl mb-4">❓</div>
            <h1 class="text-2xl font-black text-white uppercase tracking-tighter">Estado desconocido</h1>
            <p class="text-sm text-slate-400 mt-3">No pudimos verificar el estado de tu pago.</p>
            <a href="#/menu"
                class="inline-block mt-8 bg-red-600 hover:bg-red-500 text-white font-black py-3 px-6 rounded-none text-xs uppercase tracking-widest transition-all cursor-pointer">
                Volver al Menú
            </a>
        `;
    }

    container.appendChild(main);
    return container;
}