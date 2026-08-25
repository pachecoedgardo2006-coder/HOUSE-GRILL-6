import { PublicHeader } from '../../components/PublicHeader.js';

export async function renderConfirmacion() {
    const container = document.createElement('div');
    container.className = 'min-h-screen relative z-10';
    container.appendChild(PublicHeader());

    // Router basado en hash: el query string queda DESPUÉS del hash,
    // ej. "#/confirmacion?estado=pagado" -> no está en window.location.search.
    const queryString = window.location.hash.split('?')[1] || '';
    const params = new URLSearchParams(queryString);
    const estado = params.get('estado');

    const main = document.createElement('main');
    main.className = 'max-w-lg mx-auto px-4 py-12 sm:py-16 text-center';

    if (estado === 'pagado') {
        main.innerHTML = `
            <div class="glass-panel p-8 md:p-10 rounded-3xl border border-white/15 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
                <div class="absolute -right-16 -top-16 w-36 h-36 bg-purple-500/20 rounded-full blur-2xl pointer-events-none"></div>
                <div class="absolute -left-16 -bottom-16 w-36 h-36 bg-purple-700/10 rounded-full blur-2xl pointer-events-none"></div>

                <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-5 shadow-lg border border-purple-400/30 relative z-10" style="background: linear-gradient(135deg, #a56abd 0%, #6e3482 100%);">
                    <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <span class="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-full inline-block mb-3 relative z-10">
                    Pago Exitoso
                </span>
                <h1 class="text-2xl sm:text-3xl font-black uppercase tracking-tight bg-linear-to-r from-white via-slate-100 to-purple-200 bg-clip-text text-transparent relative z-10">
                    ¡Pedido Confirmado!
                </h1>
                <p class="text-xs sm:text-sm text-slate-300 mt-3 relative z-10 leading-relaxed font-medium">
                    Tu pago fue verificado y tu orden ya está en la fila de preparación en la cocina.
                </p>
                <div class="mt-8 relative z-10">
                    <a href="#/menu"
                        class="btn-purple-primary inline-block py-3.5 px-8 text-xs font-black uppercase tracking-widest shadow-lg shadow-purple-900/40 cursor-pointer">
                        Volver al Menú
                    </a>
                </div>
            </div>
        `;
    } else if (estado === 'fallido') {
        main.innerHTML = `
            <div class="glass-panel p-8 md:p-10 rounded-3xl border border-rose-500/20 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
                <div class="absolute -right-16 -top-16 w-36 h-36 bg-rose-500/10 rounded-full blur-2xl pointer-events-none"></div>

                <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-5 shadow-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 relative z-10">
                    <svg class="w-8 h-8 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                </div>
                <span class="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-full inline-block mb-3 relative z-10">
                    Transacción No Completada
                </span>
                <h1 class="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white relative z-10">
                    Pago No Procesado
                </h1>
                <p class="text-xs sm:text-sm text-slate-300 mt-3 relative z-10 leading-relaxed font-medium">
                    No pudimos procesar tu pago con la pasarela. Los productos siguen disponibles en tu carrito para reintentar.
                </p>
                <div class="mt-8 relative z-10">
                    <a href="#/carrito"
                        class="btn-purple-primary inline-block py-3.5 px-8 text-xs font-black uppercase tracking-widest shadow-lg shadow-purple-900/40 cursor-pointer">
                        Reintentar en el Carrito
                    </a>
                </div>
            </div>
        `;
    } else {
        main.innerHTML = `
            <div class="glass-panel p-8 md:p-10 rounded-3xl border border-white/15 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
                <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-5 shadow-lg border border-white/10 bg-white/5 text-slate-300 relative z-10">
                    <svg class="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                </div>
                <h1 class="text-2xl sm:text-3xl font-black uppercase tracking-tight bg-linear-to-r from-white via-slate-100 to-purple-200 bg-clip-text text-transparent relative z-10">
                    Estado Desconocido
                </h1>
                <p class="text-xs sm:text-sm text-slate-300 mt-3 relative z-10 leading-relaxed font-medium">
                    No pudimos verificar el estado actual de tu pago o comanda.
                </p>
                <div class="mt-8 relative z-10">
                    <a href="#/menu"
                        class="btn-purple-primary inline-block py-3.5 px-8 text-xs font-black uppercase tracking-widest shadow-lg shadow-purple-900/40 cursor-pointer">
                        Ir al Menú
                    </a>
                </div>
            </div>
        `;
    }

    container.appendChild(main);
    return container;
}