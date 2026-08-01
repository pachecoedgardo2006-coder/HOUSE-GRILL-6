/**
 * Header superior para las vistas públicas de cliente final.
 * No incluye login/logout: es una zona 100% pública, separada del panel administrativo.
 * @param {{ activo?: 'menu' | 'carrito' }} opciones
 */
export function PublicHeader({ activo } = {}) {
    const header = document.createElement('header');
    header.className = 'sticky top-0 z-30 bg-slate-950/95 backdrop-blur border-b border-slate-900';

    header.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <a href="#/menu" class="flex items-center gap-3">
                <div class="h-9 w-9 bg-linear-to-br from-red-600 to-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-950/50 text-lg">
                    🔥
                </div>
                <div>
                    <h1 class="font-black text-sm tracking-tighter text-white uppercase leading-tight">House Grill 6</h1>
                    <p class="text-[10px] text-red-500 font-bold uppercase tracking-widest">Pide en línea</p>
                </div>
            </a>
            <nav class="flex items-center gap-1 text-xs font-black uppercase tracking-widest">
                <a href="#/menu" class="px-3 py-2 transition ${activo === 'menu' ? 'text-white border-b-2 border-red-600' : 'text-slate-400 hover:text-white'}">
                    Menú
                </a>
                <a href="#/carrito" class="px-3 py-2 transition ${activo === 'carrito' ? 'text-white border-b-2 border-red-600' : 'text-slate-400 hover:text-white'}">
                    Carrito
                </a>
            </nav>
        </div>
    `;

    return header;
}