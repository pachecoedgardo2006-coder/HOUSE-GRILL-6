export function FormInventario({ onGuardar, onCancelarEdicion }) {
    const container = document.createElement('div');
    container.className = 'glass-card p-6 rounded-3xl shadow-2xl h-fit space-y-6 border border-white/10 bg-slate-950/60 backdrop-blur-xl';

    container.innerHTML = `
        <div class="border-b border-white/5 pb-4">
            <h2 id="form-titulo" class="text-base font-bold text-purple-300 tracking-wide flex items-center gap-2">
                <span class="text-purple-400">📦</span> Agregar Nuevo Producto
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
        formTitulo.innerHTML = `<span class="text-amber-400">✏️</span> Modificar Producto`;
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
        formTitulo.innerHTML = `<span class="text-purple-400">📦</span> Agregar Nuevo Producto`;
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