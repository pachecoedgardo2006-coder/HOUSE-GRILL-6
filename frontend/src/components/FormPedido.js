import { showToast } from './Toast.js';

export function FormPedido({ productosDisponibles, onGuardarPedido }) {
    const form = document.createElement('form');
    form.id = 'form-pedido';
    form.className = 'space-y-5';
    form.setAttribute('autocomplete', 'off'); 

    let productosSeleccionados = [];

    function render() {
        form.innerHTML = `
            <!-- Datos del Residente -->
            <div class="space-y-3 bg-white/5 p-4 rounded-2xl border border-white/10">
                <p class="text-xs font-extrabold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                    <span>📍</span> Datos de Entrega
                </p>
                <div>
                    <label class="block text-[11px] font-bold text-slate-300 mb-1.5 uppercase">Nombre del Residente *</label>
                    <input type="text" id="cliente_nombre" required autocomplete="off" class="w-full glass-input px-3.5 py-2.5 text-xs font-semibold focus:outline-none uppercase placeholder:text-slate-600">
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block text-[11px] font-bold text-slate-300 mb-1.5 uppercase">Torre / Bloque *</label>
                        <input type="text" id="torre_bloque" required autocomplete="off" class="w-full glass-input px-3.5 py-2.5 text-xs font-semibold focus:outline-none uppercase placeholder:text-slate-600">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-300 mb-1.5 uppercase">Apartamento *</label>
                        <input type="text" id="apartamento" required autocomplete="off" class="w-full glass-input px-3.5 py-2.5 text-xs font-semibold focus:outline-none uppercase placeholder:text-slate-600">
                    </div>
                </div>
                <div>
                    <label class="block text-[11px] font-bold text-slate-300 mb-1.5 uppercase">Teléfono de Contacto *</label>
                    <input type="tel" id="telefono" required autocomplete="off" class="w-full glass-input px-3.5 py-2.5 text-xs font-semibold focus:outline-none placeholder:text-slate-600">
                </div>
            </div>

            <!-- Selector de Productos -->
            <div class="space-y-3 bg-white/5 p-4 rounded-2xl border border-white/10">
                <p class="text-xs font-extrabold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                    <span>🍔</span> Selección de Combos
                </p>
                <div class="flex gap-2">
                    <select id="select-producto" class="flex-1 glass-input px-3.5 py-2.5 text-xs font-semibold focus:outline-none text-slate-200">
                        <option value="" class="bg-slate-900 text-slate-300">-- Seleccionar Combo/Plato --</option>
                        ${productosDisponibles.map(p => `
                            <option value="${p.id}" class="bg-slate-900 text-white" ${p.stock <= 0 ? 'disabled class="text-rose-400 font-bold bg-slate-900"' : ''}>
                                ${p.nombre} ($${p.precio}) - Stock: ${p.stock}
                            </option>
                        `).join('')}
                    </select>
                    <button type="button" id="btn-agregar-prod" class="btn-purple-primary text-white font-black px-4 py-2.5 rounded-xl text-sm transition-all flex items-center justify-center shrink-0 cursor-pointer">
                        ＋
                    </button>
                </div>
                <div id="lista-items" class="space-y-2 max-h-40 overflow-y-auto custom-scrollbar"></div>
                <div class="flex justify-between items-center pt-3 border-t border-white/10 text-xs">
                    <span class="font-bold text-slate-300 uppercase tracking-wider">Total Comanda:</span>
                    <span class="text-lg font-black text-transparent bg-clip-text bg-linear-to-r from-purple-200 to-white" id="label-total">$0.00</span>
                </div>
            </div>

            <!-- Logística de Pago -->
            <div class="space-y-3 bg-white/5 p-4 rounded-2xl border border-white/10">
                <p class="text-xs font-extrabold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                    <span>💳</span> Método de Pago y Logística
                </p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block text-[11px] font-bold text-slate-300 mb-1.5 uppercase">Tipo de Pago *</label>
                        <select id="tipo_pago" required class="w-full glass-input px-3.5 py-2.5 text-xs font-semibold focus:outline-none text-slate-200">
                            <option value="Efectivo" class="bg-slate-900">Efectivo</option>
                            <option value="Transferencia" class="bg-slate-900">Transferencia</option>
                        </select>
                    </div>
                    <div id="wrapper-paga-con">
                        <label class="block text-[11px] font-bold text-slate-300 mb-1.5 uppercase">¿Con cuánto paga? *</label>
                        <input type="number" id="paga_con" min="0" step="any" value="0" class="w-full glass-input px-3.5 py-2.5 text-xs font-semibold focus:outline-none">
                    </div>
                </div>
                <div id="wrapper-cambio" class="flex justify-between items-center p-3 glass-card rounded-xl border border-white/10 text-xs">
                    <span class="text-slate-400 font-medium">Vuelto para Domiciliario:</span>
                    <span class="font-bold text-purple-200 text-sm font-mono" id="label-cambio">$0.00</span>
                </div>
                <div>
                    <label class="block text-[11px] font-bold text-slate-300 mb-1.5 uppercase">Observaciones / Notas internas</label>
                    <textarea id="observaciones" rows="2" class="w-full glass-input p-3 text-xs font-medium focus:outline-none resize-none placeholder:text-slate-600"></textarea>
                </div>
            </div>

            <button type="submit" class="w-full btn-purple-primary py-4 px-4 text-xs font-black uppercase tracking-widest shadow-lg shadow-purple-900/30 cursor-pointer">
                Despachar a la Parrilla
            </button>
        `;

        configurarEventos();
    }

    function configurarEventos() {
        const btnAgregar = form.querySelector('#btn-agregar-prod');
        const selectProd = form.querySelector('#select-producto');
        const tipoPagoSelect = form.querySelector('#tipo_pago');
        const inputPagaCon = form.querySelector('#paga_con');
        const wrapperPagaCon = form.querySelector('#wrapper-paga-con');
        const wrapperCambio = form.querySelector('#wrapper-cambio');

        btnAgregar.addEventListener('click', () => {
            const prodId = parseInt(selectProd.value);
            if (!prodId) return;

            const prodOriginal = productosDisponibles.find(p => p.id === prodId);
            if (!prodOriginal) return;

            const existente = productosSeleccionados.find(p => p.producto_id === prodId);
            if (existente) {
                if (existente.cantidad < prodOriginal.stock) {
                    existente.cantidad++;
                } else {
                    showToast(`No puedes superar el stock disponible (${prodOriginal.stock} unidades)`, 'error');
                }
            } else {
                productosSeleccionados.push({
                    producto_id: prodOriginal.id,
                    nombre: prodOriginal.nombre,
                    precio: prodOriginal.precio,
                    cantidad: 1
                });
            }
            actualizarCalculos();
        });

        tipoPagoSelect.addEventListener('change', () => {
            if (tipoPagoSelect.value === 'Transferencia') {
                wrapperPagaCon.classList.add('hidden');
                wrapperCambio.classList.add('hidden');
                inputPagaCon.value = 0;
            } else {
                wrapperPagaCon.classList.remove('hidden');
                wrapperCambio.classList.remove('hidden');
            }
            actualizarCalculos();
        });

        inputPagaCon.addEventListener('input', actualizarCalculos);
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (productosSeleccionados.length === 0) {
                showToast('Debes agregar al menos un producto.', 'error');
                return;
            }

            const total = productosSeleccionados.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
            const tipoPago = tipoPagoSelect.value;
            const pagaConVal = parseFloat(inputPagaCon.value) || 0;

            const data = {
                cliente_nombre: form.querySelector('#cliente_nombre').value.trim().toUpperCase(),
                torre_bloque: form.querySelector('#torre_bloque').value.trim().toUpperCase(),
                apartamento: form.querySelector('#apartamento').value.trim().toUpperCase(),
                telefono: form.querySelector('#telefono').value,
                tipo_pago: tipoPago,
                paga_con: pagaConVal,
                observaciones: form.querySelector('#observaciones').value,
                items: productosSeleccionados
            };
            onGuardarPedido(data);
        });
    }

    function actualizarCalculos() {
        const listaItems = form.querySelector('#lista-items');
        const labelTotal = form.querySelector('#label-total');
        const labelCambio = form.querySelector('#label-cambio');
        const inputPagaCon = form.querySelector('#paga_con');
        const tipoPago = form.querySelector('#tipo_pago').value;

        listaItems.innerHTML = '';
        let total = 0;

        productosSeleccionados.forEach((item, index) => {
            total += item.precio * item.cantidad;
            const div = document.createElement('div');
            div.className = 'flex justify-between items-center glass-card p-2.5 rounded-xl border border-white/10 text-xs';
            div.innerHTML = `
                <div class="min-w-0 flex-1 pr-2">
                    <span class="font-bold text-white block truncate uppercase tracking-tight">${item.nombre}</span>
                    <span class="text-purple-300 text-[11px] font-semibold block">Subtotal: $${(item.precio * item.cantidad).toFixed(2)}</span>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <span class="text-purple-200 text-xs font-mono font-extrabold bg-white/5 px-2 py-0.5 rounded-lg border border-white/10">x${item.cantidad}</span>
                    <button type="button" class="text-slate-500 hover:text-rose-400 font-bold px-1 transition-colors cursor-pointer" data-index="${index}">✕</button>
                </div>
            `;
            div.querySelector('button').addEventListener('click', () => {
                productosSeleccionados.splice(index, 1);
                actualizarCalculos();
            });
            listaItems.appendChild(div);
        });

        labelTotal.textContent = `$${total.toFixed(2)}`;
        if (tipoPago === 'Efectivo') {
            const pagaConVal = parseFloat(inputPagaCon.value) || 0;
            const cambio = pagaConVal - total;
            labelCambio.textContent = cambio > 0 ? `$${cambio.toFixed(2)}` : '$0.00';
        }
    }

    render();
    return form;
}