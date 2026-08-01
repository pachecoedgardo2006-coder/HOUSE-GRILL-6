import api from '../../services/api.js';
import { showToast } from '../../components/Toast.js';
import { PublicHeader } from '../../components/PublicHeader.js';
import { CarritoFlotante } from '../../components/CarritoFlotante.js';
import { agregarItem } from '../../state/carrito.js';

export async function renderMenu() {
    const container = document.createElement('div');
    container.className = 'min-h-screen bg-slate-950';

    container.appendChild(PublicHeader({ activo: 'menu' }));

    const main = document.createElement('main');
    main.className = 'max-w-7xl mx-auto px-4 py-8 space-y-6';
    main.innerHTML = `
        <header class="border-b border-slate-900 pb-4">
            <h1 class="text-3xl font-black tracking-tighter text-white uppercase">Nuestro Menú</h1>
            <p class="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">
                Elige tus platos favoritos y agrégalos al carrito.
            </p>
        </header>
        <div id="grid-productos" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"></div>
    `;
    container.appendChild(main);
    container.appendChild(CarritoFlotante());

    const grid = main.querySelector('#grid-productos');

    function TarjetaProducto(producto) {
        const card = document.createElement('div');
        card.className = 'bg-slate-900/40 border border-slate-900 rounded-none p-4 flex flex-col gap-3 hover:border-red-600/40 transition';
        card.innerHTML = `
            <div>
                <h3 class="text-sm font-black text-white uppercase tracking-tight">${producto.nombre}</h3>
                ${producto.descripcion ? `<p class="text-xs text-slate-400 mt-1">${producto.descripcion}</p>` : ''}
            </div>
            <div class="flex items-center justify-between mt-auto pt-2 border-t border-slate-900">
                <span class="text-lg font-black text-amber-400">$${Number(producto.precio).toFixed(2)}</span>
                <span class="text-[10px] font-bold text-slate-500 uppercase">Stock: ${producto.stock}</span>
            </div>
            <button type="button"
                class="w-full bg-red-600 hover:bg-red-500 text-white font-black py-2 rounded-none text-xs uppercase tracking-widest transition-all active:scale-[0.98] cursor-pointer">
                Agregar al carrito
            </button>
        `;
        card.querySelector('button').addEventListener('click', () => {
            agregarItem(producto);
            showToast(`${producto.nombre} agregado al carrito`, 'success');
        });
        return card;
    }

    async function cargarProductos() {
        grid.innerHTML = `
            <div class="col-span-full text-center py-16 text-slate-600 text-xs uppercase font-black tracking-widest animate-pulse">
                Cargando el menú...
            </div>
        `;
        try {
            // Endpoint público: no requiere JWT. El interceptor de api.js solo adjunta el
            // header Authorization si hay token en sessionStorage; si no hay, simplemente lo omite.
            const productos = await api.get('/productos', {
                public: true,
            });

            if (!Array.isArray(productos)) {
                console.error('Respuesta inesperada de /productos:', productos);
                throw new TypeError(
                    'El endpoint /productos debe devolver un arreglo'
                );
            }

            const disponibles = productos.filter(
                (producto) => Number(producto.stock) > 0
            );
            const disponibles = productos.filter((p) => p.stock > 0);

            grid.innerHTML = '';

            if (disponibles.length === 0) {
                grid.innerHTML = `
                    <div class="col-span-full text-center py-16 border-2 border-dashed border-slate-900 rounded-none text-slate-600 text-xs uppercase font-black tracking-widest">
                        No hay productos disponibles por ahora.
                    </div>
                `;
                return;
            }

            disponibles.forEach((producto) => grid.appendChild(TarjetaProducto(producto)));
        } catch (error) {
            grid.innerHTML = `
                <div class="col-span-full p-6 bg-red-950/20 border border-red-900 text-red-500 text-center font-bold text-xs uppercase tracking-wider">
                    ⚠️ No se pudo cargar el menú. Intenta de nuevo más tarde.
                </div>
            `;
        }
    }

    await cargarProductos();
    return container;
}