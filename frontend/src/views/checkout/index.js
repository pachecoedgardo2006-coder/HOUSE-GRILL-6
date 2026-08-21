import api from '../../services/api.js';
import { showToast } from '../../components/Toast.js';
import { PublicHeader } from '../../components/PublicHeader.js';
import { getItems, getTotal, vaciarCarrito, suscribir } from '../../state/carrito.js';

export async function renderCheckout() {
    const container = document.createElement('div');
    container.className = 'min-h-screen relative z-10';
    container.appendChild(PublicHeader({ activo: 'carrito' }));

    const main = document.createElement('main');
    main.className = 'max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6';
    main.innerHTML = `
        <header class="glass-panel p-6 md:p-8 rounded-3xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
            <div class="absolute -right-10 -bottom-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div>
                <span class="px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-purple-300 bg-purple-500/10 border border-purple-500/20 rounded-full inline-block mb-2">Paso Final</span>
                <h1 class="text-3xl md:text-4xl font-extrabold tracking-tight text-transparent uppercase bg-linear-to-r from-white via-slate-100 to-purple-200 bg-clip-text">Finalizar Pedido</h1>
                <p class="text-xs md:text-sm text-slate-400 mt-1 font-medium">
                    Completa tus datos de entrega para continuar al pago seguro.
                </p>
            </div>
            <div class="flex items-center gap-3">
                <a href="#/carrito" class="glass-panel px-4 py-2 rounded-2xl flex items-center gap-2 border border-white/10 text-xs font-semibold text-purple-300 hover:text-white hover:border-purple-500/30 transition-all">
                    <span>←</span> Modificar carrito
                </a>
            </div>
        </header>

        <div id="aviso-carrito-vacio" class="hidden glass-panel text-center py-16 rounded-3xl border border-dashed border-white/10 text-slate-400 text-xs uppercase font-bold tracking-widest space-y-3">
            <div class="text-3xl opacity-60">🛒</div>
            <p>Tu carrito está vacío.</p>
            <a href="#/menu" class="inline-block mt-2 text-purple-300 hover:text-purple-200 underline font-semibold normal-case text-sm">
                Explorar el menú
            </a>
        </div>

        <div id="contenido-checkout" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section class="lg:col-span-7 glass-panel border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                <div class="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                    <h2 class="text-sm font-extrabold text-purple-200 uppercase tracking-wider flex items-center gap-2">
                        <span>📍</span> Datos de Entrega
                    </h2>
                </div>
                <form id="form-checkout" class="space-y-4" autocomplete="off">
                    <div>
                        <label class="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">Nombre Completo *</label>
                        <input type="text" id="cliente_nombre" required autocomplete="off" placeholder="TU NOMBRE"
                            class="w-full glass-input px-3.5 py-2.5 text-xs font-semibold focus:outline-none uppercase placeholder:text-slate-600">
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">Torre / Bloque *</label>
                            <input type="text" id="torre_bloque" required autocomplete="off" placeholder="EJ. TORRE 1"
                                class="w-full glass-input px-3.5 py-2.5 text-xs font-semibold focus:outline-none uppercase placeholder:text-slate-600">
                        </div>
                        <div>
                            <label class="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">Apartamento *</label>
                            <input type="text" id="apartamento" required autocomplete="off" placeholder="EJ. 302"
                                class="w-full glass-input px-3.5 py-2.5 text-xs font-semibold focus:outline-none uppercase placeholder:text-slate-600">
                        </div>
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">Teléfono de Contacto *</label>
                        <input type="tel" id="telefono" required autocomplete="off" placeholder="EJ. 3001234567"
                            class="w-full glass-input px-3.5 py-2.5 text-xs font-semibold focus:outline-none placeholder:text-slate-600">
                    </div>
                    <button type="submit" id="btn-pagar"
                        class="w-full btn-purple-primary py-4 px-4 text-xs font-black uppercase tracking-widest shadow-lg shadow-purple-900/40 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2">
                        Pagar Pedido
                    </button>
                </form>
            </section>

            <section class="lg:col-span-5 glass-card border border-white/10 rounded-3xl p-6 space-y-4">
                <h2 class="text-sm font-extrabold text-purple-200 uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-white/10">
                    <span>🧾</span> Resumen del Pedido
                </h2>
                <div id="resumen-items" class="space-y-2.5 max-h-64 overflow-y-auto custom-scrollbar pr-1"></div>
                <div class="flex justify-between items-center pt-3 border-t border-white/10 text-sm">
                    <span class="font-bold text-slate-300 uppercase tracking-wider text-xs">Total:</span>
                    <span id="resumen-total" class="text-xl font-black text-transparent bg-clip-text bg-linear-to-r from-purple-200 via-purple-300 to-white">$0.00</span>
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
            fila.className = 'glass-card border border-white/10 p-3 rounded-xl flex justify-between items-center text-xs';
            fila.innerHTML = `
                <div class="min-w-0 flex-1 pr-2">
                    <span class="font-bold text-white uppercase tracking-tight truncate block">
                        ${item.nombre}
                    </span>
                    <span class="text-purple-300 font-semibold font-mono text-[11px]">x${item.cantidad} ($${item.precio.toFixed(2)} c/u)</span>
                </div>
                <span class="text-purple-200 font-bold font-mono shrink-0">$${(item.precio * item.cantidad).toFixed(2)}</span>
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
            const resultadoPedido = await api.post('/pedidos/usuario', payload);
            const pedidoId = resultadoPedido.pedido_id;

            // 2. Iniciar el proceso de pago con el pedido recién creado
            const resultadoPago = await api.post('/pagos/iniciar', { pedido_id: pedidoId });

            // 3. Vaciar el carrito local y redirigir a la pasarela de pago
            vaciarCarrito();
            window.location.href = resultadoPago.redirectUrl;
        } catch (error) {
            const msgError = error.response?.data?.error || 'No pudimos procesar tu pedido. Intenta de nuevo.';
            showToast(msgError, 'error');
            btnPagar.disabled = false;
            btnPagar.textContent = 'Pagar Pedido';
        }
    });

    suscribir(renderResumen);
    renderResumen();

    return container;
}