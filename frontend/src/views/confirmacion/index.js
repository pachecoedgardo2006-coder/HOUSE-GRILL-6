import { PublicHeader } from '../../components/PublicHeader.js';

export async function renderConfirmacion() {
    const container = document.createElement('div');
    container.className = 'min-h-screen bg-slate-950';
    container.appendChild(PublicHeader());

    /*
     * El query string está después del hash:
     * #/confirmacion?estado=pagado&pedido_id=3
     */
    const queryString = window.location.hash.split('?')[1] || '';
    const params = new URLSearchParams(queryString);

    const estado = params.get('estado');
    const pedidoId = params.get('pedido_id');

    const referenciaPedido = pedidoId
        ? `<p class="text-xs font-black text-amber-400 mt-3 uppercase tracking-widest">
               Pedido #${pedidoId}
           </p>`
        : '';

    const main = document.createElement('main');
    main.className = 'max-w-lg mx-auto px-4 py-20 text-center';

    if (estado === 'pagado') {
        main.innerHTML = `
            <div class="text-6xl mb-5">🔥</div>

            <h1 class="text-3xl font-black text-white uppercase tracking-tighter">
                ¡Pago aprobado!
            </h1>

            ${referenciaPedido}

            <p class="text-sm text-slate-400 mt-4">
                Tu pedido fue confirmado y ya está en proceso de preparación.
            </p>

            <a
                href="#/menu"
                class="inline-block mt-8 bg-red-600 hover:bg-red-500 text-white font-black py-3 px-6 rounded-none text-xs uppercase tracking-widest transition-all cursor-pointer"
            >
                Volver al menú
            </a>
        `;
    } else if (estado === 'fallido') {
        main.innerHTML = `
            <div class="text-6xl mb-5">⚠️</div>

            <h1 class="text-3xl font-black text-red-500 uppercase tracking-tighter">
                Pago no completado
            </h1>

            ${referenciaPedido}

            <p class="text-sm text-slate-400 mt-4">
                Interledger no pudo completar el pago. Puedes regresar al menú e iniciar un nuevo pedido.
            </p>

            <a
                href="#/menu"
                class="inline-block mt-8 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3 px-6 rounded-none text-xs uppercase tracking-widest transition-all cursor-pointer"
            >
                Volver al menú
            </a>
        `;
    } else {
        main.innerHTML = `
            <div class="text-6xl mb-5">❓</div>

            <h1 class="text-3xl font-black text-white uppercase tracking-tighter">
                Estado desconocido
            </h1>

            ${referenciaPedido}

            <p class="text-sm text-slate-400 mt-4">
                No fue posible determinar el resultado del pago.
            </p>

            <a
                href="#/menu"
                class="inline-block mt-8 bg-red-600 hover:bg-red-500 text-white font-black py-3 px-6 rounded-none text-xs uppercase tracking-widest transition-all cursor-pointer"
            >
                Volver al menú
            </a>
        `;
    }

    container.appendChild(main);
    return container;
}
