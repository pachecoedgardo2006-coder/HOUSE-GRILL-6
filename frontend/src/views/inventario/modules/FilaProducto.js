export function FilaProducto({ producto, onEditar }) {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-purple-950/20 transition-all duration-200 border-b border-white/5 group';
    
    const esStockBajo = producto.stock <= 5;

    tr.innerHTML = `
        <td class="py-4 px-4 font-mono text-xs text-purple-300/60 group-hover:text-purple-300 transition-colors font-medium">#${producto.id}</td>
        <td class="py-4 px-4 font-semibold text-white tracking-wide">${producto.nombre}</td>
        <td class="py-4 px-4 text-xs text-slate-400 max-w-xs truncate font-normal tracking-wide">${producto.descripcion || '—'}</td>
        <td class="py-4 px-4 font-mono font-bold text-slate-100">$${Number(producto.precio).toFixed(2)}</td>
        <td class="py-4 px-4">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide shadow-sm backdrop-blur-md transition-all ${
                esStockBajo 
                    ? 'bg-red-500/10 text-red-400 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.15)]' 
                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.15)]'
            }">
                <span class="w-1.5 h-1.5 rounded-full ${esStockBajo ? 'bg-red-400 animate-pulse' : 'bg-emerald-400'}"></span>
                ${producto.stock} U. ${esStockBajo ? '(¡Bajo!)' : ''}
            </span>
        </td>
        <td class="py-4 px-4 text-right">
            <button class="btn-edit bg-white/5 hover:bg-purple-600/30 text-purple-200 hover:text-white border border-white/10 hover:border-purple-400/40 text-xs font-semibold py-1.5 px-3.5 rounded-xl transition-all duration-200 shadow-sm cursor-pointer hover:shadow-[0_0_15px_rgba(165,106,189,0.25)]">
                Modificar
            </button>
        </td>
    `;

    tr.querySelector('.btn-edit').addEventListener('click', () => onEditar(producto));
    return tr;
}