import api from '../../services/api.js';
import { showToast } from '../../components/Toast.js';
import { FilaProducto } from './modules/FilaProducto.js';
import { FormInventario } from './modules/FormInventario.js';

export async function renderInventario() {
    const container = document.createElement('div');
    container.className = 'p-6 sm:p-8 space-y-8 min-h-screen text-slate-100 relative z-10 max-w-7xl mx-auto';

    container.innerHTML = `
        <!-- HEADER DE SECCIÓN -->
        <header class="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-white/5 gap-4">
            <div>
                <div class="flex items-center gap-2">
                    <span class="inline-block w-2.5 h-2.5 rounded-full bg-purple-400 shadow-[0_0_12px_#a56abd]"></span>
                    <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-sans">Auditoría de Inventario</h1>
                </div>
                <p class="text-xs text-slate-400 mt-1 font-medium tracking-wide">Control atómico de unidades de insumos y platos del restaurante.</p>
            </div>
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-950/40 border border-purple-500/20 text-purple-300 text-xs font-semibold backdrop-blur-md">
                <svg class="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>
                <span>Gestión de Stock</span>
            </div>
        </header>

        <div class="grid grid-cols-1 xl:grid-cols-4 gap-8 items-start">
            <!-- TABLA DINÁMICA (IZQUIERDA) -->
            <div class="xl:col-span-3 glass-panel rounded-3xl p-6 shadow-2xl border border-white/10 overflow-hidden backdrop-blur-xl bg-slate-950/40">
                <div class="overflow-x-auto custom-scrollbar">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="border-b border-white/10 text-[11px] text-purple-300 font-bold uppercase tracking-wider bg-white/2">
                                <th class="py-3.5 px-4 rounded-l-xl">ID</th>
                                <th class="py-3.5 px-4">Nombre / Plato</th>
                                <th class="py-3.5 px-4">Descripción</th>
                                <th class="py-3.5 px-4">Precio Base</th>
                                <th class="py-3.5 px-4">Stock Disponible</th>
                                <th class="py-3.5 px-4 text-right rounded-r-xl">Acción</th>
                            </tr>
                        </thead>
                        <tbody id="tabla-productos-body" class="divide-y divide-white/5 text-sm"></tbody>
                    </table>
                </div>
            </div>

            <!-- SLOT DEL FORMULARIO MODULAR (DERECHA) -->
            <div id="form-slot-inventario" class="w-full"></div>
        </div>
    `;

    const tbody = container.querySelector('#tabla-productos-body');
    const formSlot = container.querySelector('#form-slot-inventario');

    // Instanciamos el componente de manera aislada
    const compFormulario = FormInventario({
        onGuardar: async (payload) => {
            const { id, ...datosProducto } = payload;
            try {
                if (id) {
                    await api.put(`/inventario/${id}`, datosProducto);
                    showToast('Producto actualizado con éxito', 'success');
                } else {
                    await api.post('/inventario', datosProducto);
                    showToast('Nuevo producto guardado en catálogo', 'success');
                }
                compFormulario.resetearFormulario();
                await refrescarTabla();
            } catch (error) {
                showToast('Error al salvar el producto en la base de datos.', 'error');
            }
        },
        onCancelarEdicion: () => {
            // Lógica extra si decides limpiar estados de selección paralelos
        }
    });

    // Inyectamos el nodo del formulario
    formSlot.appendChild(compFormulario);

    async function refrescarTabla() {
        tbody.innerHTML = '';
        try {
            const productos = await api.get('/inventario');

            if (productos.length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="6" class="text-center py-12 text-slate-500 text-xs uppercase font-bold tracking-widest">
                            <div class="flex flex-col items-center justify-center gap-2">
                                <svg class="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path></svg>
                                <span>No hay productos registrados en inventario.</span>
                            </div>
                        </td>
                    </tr>
                `;
                return;
            }

            productos.forEach(p => {
                const fila = FilaProducto({
                    producto: p,
                    onEditar: (productoSeleccionado) => {
                        // Invocamos la función interna del componente para cargar los datos
                        compFormulario.cargarProductoParaEdicion(productoSeleccionado);
                    }
                });
                tbody.appendChild(fila);
            });
        } catch (error) {
            console.error('Error al cargar la tabla de inventario:', error);
            showToast('Error al cargar productos del inventario.', 'error');
        }
    }

    await refrescarTabla();
    return container;
}