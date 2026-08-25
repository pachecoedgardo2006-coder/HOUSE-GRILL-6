/**
 * Header superior para las vistas públicas de cliente final.
 * No incluye login/logout: es una zona 100% pública, separada del panel administrativo.
 * @param {{ activo?: 'menu' | 'carrito' }} opciones
 */
export function PublicHeader({ activo } = {}) {
    const header = document.createElement('header');
    header.className = 'sticky top-0 z-30 glass-panel backdrop-blur-xl border-b border-white/10';

    header.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <a href="#/menu" class="flex items-center gap-3 group">
                <div class="h-10 w-10 rounded-2xl flex items-center justify-center shadow-lg border border-purple-400/30 text-xs font-black text-white tracking-wider transition-transform group-hover:scale-105" style="background: linear-gradient(135deg, #a56abd 0%, #6e3482 100%);">
                    HG
                </div>
                <div>
                    <h1 class="font-black text-sm tracking-tight  uppercase leading-tight bg-linear-to-r from-white via-slate-100 to-purple-200 bg-clip-text text-transparent">House Grill 6</h1>
                    <p class="text-[10px] text-purple-300 font-bold uppercase tracking-widest">Pide en línea</p>
                </div>
            </a>
            <nav class="flex items-center gap-1 text-xs font-bold uppercase tracking-wider">
                <a href="#/menu" class="px-4 py-2 rounded-xl transition-all ${activo === 'menu' ? 'bg-purple-500/20 text-purple-200 border border-purple-500/30' : 'text-slate-400 hover:text-white hover:bg-white/5'}">
                    Menú
                </a>
                <a href="#/carrito" class="px-4 py-2 rounded-xl transition-all ${activo === 'carrito' ? 'bg-purple-500/20 text-purple-200 border border-purple-500/30' : 'text-slate-400 hover:text-white hover:bg-white/5'}">
                    Carrito
                </a>
            </nav>
        </div>
    `;

    return header;
}