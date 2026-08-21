// frontend/src/views/historial/modules/FilaHistorial.js
export function FilaHistorial({ pedido }) {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-purple-950/20 transition-all duration-200 group border-b border-white/5';

    const fecha = new Date(pedido.fecha).toLocaleDateString('es-CO', {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const estadoBadge = pedido.estado === 'Entregado' 
        ? `<span class="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.15)]"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>Entregado</span>`
        : `<span class="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold rounded-full bg-red-500/10 text-red-400 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.15)]"><span class="w-1.5 h-1.5 rounded-full bg-red-400"></span>Cancelado</span>`;

    const itemsList = pedido.items.map(item => 
        `<span class="block text-xs font-semibold text-slate-200 tracking-wide">${item.cantidad}x ${item.nombre}</span>`
    ).join('');

    tr.innerHTML = `
        <td class="p-4 font-mono text-xs text-purple-300/60 group-hover:text-purple-300 transition-colors font-medium">
            #${pedido.id}
            <span class="block text-[10px] text-slate-400 font-sans mt-0.5">${fecha}</span>
        </td>
        <td class="p-4 font-semibold text-white tracking-wide">
            ${pedido.cliente_nombre}
            <span class="block text-xs font-normal text-slate-400 font-mono tracking-normal mt-0.5">${pedido.telefono}</span>
        </td>
        <td class="p-4 text-xs text-slate-300 font-medium tracking-wide">
            <span class="text-purple-400/80 font-bold">Torre:</span> ${pedido.torre_bloque} 
            <span class="text-purple-400/80 font-bold ml-2">Apt:</span> ${pedido.apartamento}
        </td>
        <td class="p-4 space-y-0.5 max-w-xs truncate">
            ${itemsList}
        </td>
        <td class="p-4 text-right font-mono font-bold text-slate-100 text-base">
            $${pedido.total.toLocaleString()}
        </td>
        <td class="p-4 text-center text-xs font-medium tracking-wide">
            <span class="text-slate-200 block font-semibold">${pedido.tipo_pago}</span>
            ${pedido.tipo_pago === 'Efectivo' ? `<span class="text-[10px] text-slate-400 font-mono tracking-normal block mt-0.5">Vuelto: $${pedido.cambio.toLocaleString()}</span>` : ''}
        </td>
        <td class="p-4 text-center">
            ${estadoBadge}
        </td>
    `;
    return tr;
}