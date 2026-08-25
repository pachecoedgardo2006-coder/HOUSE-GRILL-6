export function FormInventario({ onGuardar, onCancelarEdicion }) {
    const container = document.createElement('div');
    container.className = 'glass-card p-6 rounded-3xl shadow-2xl h-fit space-y-6 border border-white/10 bg-slate-950/60 backdrop-blur-xl';

    container.innerHTML = `
        <div class="border-b border-white/5 pb-4">
            <h2 id="form-titulo" class="text-base font-bold text-purple-300 tracking-wide flex items-center gap-2">
                <svg class="w-4 h-4 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"></path><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path></svg>
                Agregar Nuevo Producto
            </h2>
            <p class="text-xs text-slate-400 font-normal mt-1">Introduce un nuevo plato al menú o ingrediente base.</p>
        </div>
        
        <form id="form-producto-inv" class="space-y-4" autocomplete="off">
            <input type="hidden" id="edit-id" value="">
            
            <div>
                <label class="block text-xs font-medium text-slate-300 mb-1.5">Nombre Completo *</label>
                <input type="text" id="inv-nombre" required autocomplete="off" class="w-full glass-input px-3.5 py-2.5 text-sm placeholder-slate-500 text-white focus:outline-none">
            </div>
            
            <div>
                <label class="block text-xs font-medium text-slate-300 mb-1.5">Descripción corta</label>
                <input type="text" id="inv-descripcion" autocomplete="off" class="w-full glass-input px-3.5 py-2.5 text-sm placeholder-slate-500 text-white focus:outline-none">
            </div>
            
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-xs font-medium text-slate-300 mb-1.5">Precio ($) *</label>
                    <input type="number" id="inv-precio" min="0" step="any" required autocomplete="off" class="w-full glass-input px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none">
                </div>
                <div>
                    <label class="block text-xs font-medium text-slate-300 mb-1.5">Stock Inicial *</label>
                    <input type="number" id="inv-stock" min="0" required autocomplete="off" class="w-full glass-input px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none">
                </div>
            </div>
            
            <div class="flex gap-2 pt-3">
                <button type="submit" class="flex-1 btn-purple-primary py-2.5 px-4 text-xs font-bold tracking-wide shadow-lg cursor-pointer">
                    Guardar Cambios
                </button>
                <button type="button" id="btn-cancelar-edicion" class="hidden bg-white/5 hover:bg-white/10 text-slate-300 py-2.5 px-3.5 rounded-xl text-xs transition font-semibold cursor-pointer border border-white/10">
                    Cancelar
                </button>
            </div>
        </form>
    `;

    const form = container.querySelector('#form-producto-inv');
    const formTitulo = container.querySelector('#form-titulo');
    const btnCancelar = container.querySelector('#btn-cancelar-edicion');

    const inputId = container.querySelector('#edit-id');
    const inputNombre = container.querySelector('#inv-nombre');
    const inputDescripcion = container.querySelector('#inv-descripcion');
    const inputPrecio = container.querySelector('#inv-precio');
    const inputStock = container.querySelector('#inv-stock');

    // Método expuesto para activar el modo de edición desde la vista externa
    container.cargarProductoParaEdicion = (producto) => {
        formTitulo.innerHTML = `<svg class="w-4 h-4 text-amber-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path><path d="m15 5 4 4"></path></svg> Modificar Producto`;
        formTitulo.className = 'text-base font-bold text-amber-300 tracking-wide flex items-center gap-2';
        btnCancelar.classList.remove('hidden');

        inputId.value = producto.id;
        inputNombre.value = producto.nombre;
        inputDescripcion.value = producto.descripcion || '';
        inputPrecio.value = producto.precio;
        inputStock.value = producto.stock;
    };

    // Método expuesto para limpiar el formulario y volver al modo Agregar
    container.resetearFormulario = () => {
        formTitulo.innerHTML = `<svg class="w-4 h-4 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"></path><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path></svg> Agregar Nuevo Producto`;
        formTitulo.className = 'text-base font-bold text-purple-300 tracking-wide flex items-center gap-2';
        btnCancelar.classList.add('hidden');
        form.reset();
        inputId.value = '';
    };

    btnCancelar.addEventListener('click', () => {
        container.resetearFormulario();
        if (onCancelarEdicion) onCancelarEdicion();
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const payload = {
            id: inputId.value || null,
            nombre: inputNombre.value,
            descripcion: inputDescripcion.value,
            precio: parseFloat(inputPrecio.value),
            stock: parseInt(inputStock.value)
        };

        onGuardar(payload);
    });

    return container;
}