import api from '../../services/api.js';
import { showToast } from '../../components/Toast.js';
import { PublicHeader } from '../../components/PublicHeader.js';
import { getItems, getTotal, vaciarCarrito, suscribir } from '../../state/carrito.js';

export async function renderCheckout() {
    const container = document.createElement('div');
    container.className = 'min-h-screen bg-slate-950';
    container.appendChild(PublicHeader({ activo: 'carrito' }));

    const main = document.createElement('main');
    main.className = 'max-w-4xl mx-auto px-4 py-8';
    main.innerHTML = `
        <header class="border-b border-slate-900 pb-4 mb-6">
            <h1 class="text-3xl font-black tracking-tighter text-white uppercase">Finalizar Pedido</h1>
            <p class="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">
                Completa tus datos de entrega para continuar al pago.
            </p>
        </header>

        <div id="aviso-carrito-vacio" class="hidden text-center py-16 border-2 border-dashed border-slate-900 text-slate-600 text-xs uppercase font-black tracking-widest">
            Tu carrito está vacío. <a href="#/menu" class="text-red-500 hover:underline">Ver el menú</a>
        </div>

        <div id="contenido-checkout" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section class="lg:col-span-7 bg-slate-950 border border-slate-900 rounded-none p-5 shadow-2xl">
                <h2 class="text-sm font-black mb-5 text-red-500 uppercase tracking-widest">Datos de Entrega</h2>
                <form id="form-checkout" class="space-y-4" autocomplete="off">
                    <div>
                        <label class="block text-xs font-semibold text-slate-400 mb-1">Nombre Completo *</label>
                        <input type="text" id="cliente_nombre" required autocomplete="off"
                            class="w-full bg-slate-950 border border-slate-900 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-600 transition uppercase">
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-semibold text-slate-400 mb-1">Torre / Bloque *</label>
                            <input type="text" id="torre_bloque" required autocomplete="off"
                                class="w-full bg-slate-950 border border-slate-900 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-600 transition uppercase">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-400 mb-1">Apartamento *</label>
                            <input type="text" id="apartamento" required autocomplete="off"
                                class="w-full bg-slate-950 border border-slate-900 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-600 transition uppercase">
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-400 mb-1">Teléfono de Contacto *</label>
                        <input type="tel" id="telefono" required autocomplete="off"
                            class="w-full bg-slate-950 border border-slate-900 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-600 transition">
                    </div>
                    <button type="submit" id="btn-pagar"
                        class="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3 px-4 rounded-xl shadow-lg shadow-amber-950/10 active:scale-[0.98] transition-all text-sm uppercase tracking-wider cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        Pagar
                    </button>
                </form>
            </section>

            <section class="lg:col-span-5 bg-slate-900/40 border border-slate-900 rounded-none p-5 space-y-3">
                <h2 class="text-sm font-black text-mostaza-caliente uppercase tracking-widest">Resumen del Pedido</h2>
                <div id="resumen-items" class="space-y-2 max-h-64 overflow-y-auto custom-scrollbar"></div>
                <div class="flex justify-between items-center pt-3 border-t border-slate-900 text-sm">
                    <span class="font-black text-slate-300 uppercase tracking-wider">Total:</span>
                    <span id="resumen-total" class="text-xl font-black text-amber-400">$0.00</span>
                </div>
            </section>
        </div>
    `;
    container.appendChild(main);

    const avisoVacio = main.querySelector('#aviso-carrito-vacio');
    const contenido = main.querySelector('#contenido-checkout');
    const resumenItems = main.querySelector('#resumen-items');
    const resumenTotal = main.querySelector('#resumen-total');
    const form = main.querySelector('#form-checkout');
    const btnPagar = main.querySelector('#btn-pagar');

    function renderResumen() {
        const items = getItems();

        if (items.length === 0) {
            avisoVacio.classList.remove('hidden');
            contenido.classList.add('hidden');
            return;
        }
        avisoVacio.classList.add('hidden');
        contenido.classList.remove('hidden');

        resumenItems.innerHTML = '';
        items.forEach((item) => {
            const fila = document.createElement('div');
            fila.className = 'flex justify-between items-center bg-slate-950 p-2 rounded-lg border border-slate-900 text-xs';
            fila.innerHTML = `
                <span class="font-bold text-white uppercase tracking-tight truncate pr-2">
                    ${item.nombre} <span class="text-amber-400 font-mono">x${item.cantidad}</span>
                </span>
                <span class="text-red-500 font-medium shrink-0">$${(item.precio * item.cantidad).toFixed(2)}</span>
            `;
            resumenItems.appendChild(fila);
        });

        resumenTotal.textContent = `$${getTotal().toFixed(2)}`;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const items = getItems();
        if (items.length === 0) {
            showToast('Tu carrito está vacío.', 'error');
            return;
        }

        const payload = {
            cliente_nombre: form.querySelector('#cliente_nombre').value.trim().toUpperCase(),
            torre_bloque: form.querySelector('#torre_bloque').value.trim().toUpperCase(),
            apartamento: form.querySelector('#apartamento').value.trim().toUpperCase(),
            telefono: form.querySelector('#telefono').value.trim(),
            items: items.map((item) => ({
                producto_id: item.producto_id,
                cantidad: item.cantidad,
            })),
        };

        btnPagar.disabled = true;
        btnPagar.textContent = 'Procesando...';

        try {
            // 1. Crear el pedido del cliente final (endpoint público, distinto del /pedidos interno de admin)
            const resultadoPedido = await api.post(
                '/pedidos/usuario',
                payload,
                { public: true }
            );

            const pedidoId = resultadoPedido.pedido_id;

            if (!pedidoId) {
                throw new Error('El backend no devolvió el ID del pedido.');
            }

            // 2. Iniciar el proceso de pago Interledger
            const resultadoPago = await api.post(
                '/pagos/iniciar',
                { pedido_id: pedidoId },
                { public: true }
            );

            if (!resultadoPago?.redirectUrl) {
                throw new Error('Interledger no devolvió una URL de autorización.');
            }

            // 3. Vaciar el carrito y abrir la autorización del test wallet
            vaciarCarrito();
            window.location.assign(resultadoPago.redirectUrl);
        } catch (error) {
            const msgError = error.response?.data?.error || 'No pudimos procesar tu pedido. Intenta de nuevo.';
            showToast(msgError, 'error');
            btnPagar.disabled = false;
            btnPagar.textContent = 'Pagar';
        }
    });

    suscribir(renderResumen);
    renderResumen();

    return container;
}