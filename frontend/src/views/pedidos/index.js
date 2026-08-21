import api from '../../services/api.js';
import { FormPedido } from '../../components/FormPedido.js';
import { TarjetaPedido } from '../../components/TarjetaPedido.js';
import { showToast } from '../../components/Toast.js';

export async function renderPedidos() {
    const container = document.createElement('div');
    container.className = 'space-y-6 w-full max-w-7xl mx-auto px-4';

    container.innerHTML = `
        <header class="glass-panel p-6 md:p-8 rounded-3xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
            <div class="absolute -right-10 -bottom-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div>
                <span class="px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-purple-300 bg-purple-500/10 border border-purple-500/20 rounded-full inline-block mb-2">Módulo Operativo</span>
                <h1 class="text-3xl font-extrabold tracking-tight text-transparent uppercase bg-linear-to-r from-white via-slate-100 to-purple-200 bg-clip-text">Gestión de Pedidos</h1>
                <p class="text-xs text-slate-400 mt-1 font-semibold uppercase tracking-wider">Comandero interno y monitoreo de brasas en tiempo real.</p>
            </div>
            <div class="flex items-center gap-2 glass-panel px-4 py-2 rounded-2xl border border-white/10 shrink-0">
                <span class="w-2.5 h-2.5 rounded-full bg-purple-400 animate-ping"></span>
                <span class="text-xs font-bold text-slate-200 uppercase tracking-wider">Parrilla Activa</span>
            </div>
        </header> 

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <!-- Sección de Despacho (Formulario) -->
            <section class="lg:col-span-5 glass-panel border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                <div class="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                    <h2 class="text-sm font-extrabold text-purple-200 uppercase tracking-wider flex items-center gap-2">
                        CREACIÓN DE PEDIDOS
                    </h2>
                </div>
                <div id="form-slot"></div>
            </section>

            <!-- Sección de Monitoreo Activo (Tarjetas) -->
            <section class="lg:col-span-7 space-y-4">
                <div class="flex items-center justify-between px-2">
                    <h2 class="text-sm font-extrabold text-purple-200 uppercase tracking-wider flex items-center gap-2">
                        Monitoreo en Línea (Cocina)
                    </h2>
                </div>
                <div id="contenedor-tarjetas" class="grid grid-cols-1 sm:grid-cols-2 gap-4 auto-rows-max items-start"></div>
            </section>
        </div>
    `;

    let productosDisponibles = [];

    async function inicializarVista() {
        try {
            productosDisponibles = await api.get('/inventario');
            montarFormulario();
            await cargarTarjetasActivas();
        } catch (error) {
            showToast('Error al inicializar el panel de comandas.', 'error');
        }
    }

    function montarFormulario() {
        const slot = container.querySelector('#form-slot');
        slot.innerHTML = ''; // Ciclo de vida limpio: previene duplicidad de listeners
        
        slot.appendChild(FormPedido({
            productosDisponibles,
            onGuardarPedido: async (payload) => {
                try {
                    await api.post('/pedidos', { ...payload, fecha: new Date().toISOString() });
                    showToast('¡Pedido enviado a las brasas con éxito!', 'success');
                    
                    // Sincronización estricta de UI y persistencia real
                    productosDisponibles = await api.get('/inventario');
                    montarFormulario();
                    await cargarTarjetasActivas();
                } catch (error) {
                    const msgError = error.response?.data?.error || 'Verifique insumos o red.';
                    showToast(`Error: ${msgError}`, 'error');
                }
            }
        }));
    }

    async function cargarTarjetasActivas() {
        const tarjetasContainer = container.querySelector('#contenedor-tarjetas');
        tarjetasContainer.innerHTML = ''; // Limpieza previa del slot

        try {
            const todosLosPedidos = await api.get('/pedidos');
            // Se filtran únicamente los estados activos en cocina
            const activos = todosLosPedidos.filter(p => p.estado === 'Pendiente' || p.estado === 'En preparación');

            if (activos.length === 0) {
                tarjetasContainer.innerHTML = `
                    <div class="col-span-full text-center py-16 glass-panel rounded-3xl border border-dashed border-white/10 text-slate-400 text-xs uppercase font-black tracking-widest">
                        Parrilla vacía. No hay pedidos activos.
                    </div>
                `;
                return;
            }

            activos.forEach(pedido => {
                tarjetasContainer.appendChild(TarjetaPedido({
                    pedido,
                    onCambiarEstado: async (id, nuevoEstado) => {
                        try {
                            await api.put(`/pedidos/${id}`, { estado: nuevoEstado });
                            showToast(`Pedido #${id} pasó a [${nuevoEstado.toUpperCase()}]`, 'info');
                            
                            // Mutación inmediata y actualización del inventario/stock remanente
                            productosDisponibles = await api.get('/inventario');
                            montarFormulario();
                            await cargarTarjetasActivas();
                        } catch (error) {
                            showToast('Error al actualizar el estado en cocina.', 'error');
                        }
                    }
                }));
            });
        } catch (error) {
            showToast('Error al conectar con el monitor de cocina.', 'error');
        }
    }

    await inicializarVista();
    return container;
}