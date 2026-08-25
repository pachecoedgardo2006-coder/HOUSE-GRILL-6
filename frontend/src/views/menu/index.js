import api from '../../services/api.js';
import { showToast } from '../../components/Toast.js';
import { PublicHeader } from '../../components/PublicHeader.js';
import { CarritoFlotante } from '../../components/CarritoFlotante.js';
import { agregarItem } from '../../state/carrito.js';

export async function renderMenu() {
    const container = document.createElement('div');
    container.className = 'min-h-screen relative z-10';

    container.appendChild(PublicHeader({ activo: 'menu' }));

    const main = document.createElement('main');
    main.className = 'max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8';
    main.innerHTML = `
        <header class="glass-panel p-6 md:p-8 rounded-3xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
            <div class="absolute -right-10 -bottom-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div>
                <span class="px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-purple-300 bg-purple-500/10 border border-purple-500/20 rounded-full inline-block mb-2">Carta Digital</span>
                <h1 class="text-3xl md:text-4xl font-extrabold tracking-tight text-transparent uppercase bg-linear-to-r from-white via-slate-100 to-purple-200 bg-clip-text">Nuestro Menú</h1>
                <p class="text-xs md:text-sm text-slate-400 mt-1 font-medium">
                    Elige tus platos favoritos y agrégalos al carrito.
                </p>
            </div>
            <div class="flex items-center gap-3">
                <div class="glass-panel px-4 py-2 rounded-2xl flex items-center gap-2 border border-white/10 text-xs font-semibold text-slate-300">
                    <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    Cocina Disponible
                </div>
            </div>
        </header>
        <div id="grid-productos" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"></div>
    `;
    container.appendChild(main);
    container.appendChild(CarritoFlotante());

    const grid = main.querySelector('#grid-productos');

    function TarjetaProducto(producto) {
        const card = document.createElement('div');
        card.className = 'glass-card p-5 flex flex-col gap-4 border border-white/10 rounded-2xl hover:border-purple-500/40 transition-all duration-300 hover:-translate-y-1 group relative overflow-hidden';
        card.innerHTML = `
            <div class="absolute -right-12 -top-12 w-28 h-28 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all"></div>
            <div class="space-y-1.5 relative z-10">
                <div class="flex items-start justify-between gap-2">
                    <h3 class="text-base font-bold text-white tracking-tight group-hover:text-purple-200 transition-colors uppercase">${producto.nombre}</h3>
                    <span class="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider rounded-lg bg-white/5 border border-white/10 text-slate-400 shrink-0">
                        Stock: ${producto.stock}
                    </span>
                </div>
                ${producto.descripcion ? `<p class="text-xs text-slate-400 leading-relaxed line-clamp-2">${producto.descripcion}</p>` : ''}
            </div>
            
            <div class="flex items-center justify-between mt-auto pt-3 border-t border-white/10 relative z-10">
                <div>
                    <span class="text-[10px] text-slate-400 block uppercase font-semibold">Precio</span>
                    <span class="text-xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-purple-200 via-purple-300 to-white">$${Number(producto.precio).toFixed(2)}</span>
                </div>
                <button type="button"
                    class="btn-purple-primary text-xs py-2.5 px-4 font-bold tracking-wide flex items-center gap-2 cursor-pointer uppercase">
                    <span>Agregar</span>
                    <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>
                </button>
            </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
            agregarItem(producto);
            showToast(`${producto.nombre} agregado al carrito`, 'success');
        });
        return card;
    }

    async function cargarProductos() {
        grid.innerHTML = `
            <div class="col-span-full text-center py-20 glass-panel rounded-3xl border border-white/10 flex flex-col items-center justify-center gap-3">
                <div class="w-8 h-8 border-2 border-purple-500/20 border-t-purple-400 rounded-full animate-spin"></div>
                <p class="text-slate-400 text-xs font-semibold uppercase tracking-widest">Cargando el menú...</p>
            </div>
        `;
        try {
            // Endpoint público: no requiere JWT. El interceptor de api.js solo adjunta el
            // header Authorization si hay token en sessionStorage; si no hay, simplemente lo omite.
            const productos = await api.get('/productos');
            const disponibles = productos.filter((p) => p.stock > 0);

            grid.innerHTML = '';

            if (disponibles.length === 0) {
                grid.innerHTML = `
                    <div class="col-span-full text-center py-16 glass-panel rounded-3xl border border-dashed border-white/10 text-slate-400 text-xs uppercase font-semibold tracking-widest">
                        No hay productos disponibles por ahora.
                    </div>
                `;
                return;
            }

            disponibles.forEach((producto) => grid.appendChild(TarjetaProducto(producto)));
        } catch (error) {
            grid.innerHTML = `
                <div class="col-span-full p-6 glass-panel border border-rose-500/30 bg-rose-500/10 rounded-3xl text-rose-300 text-center font-semibold text-xs uppercase tracking-wider">
                    No se pudo cargar el menú. Intenta de nuevo más tarde.
                </div>
            `;
        }
    }

    await cargarProductos();
    return container;
}