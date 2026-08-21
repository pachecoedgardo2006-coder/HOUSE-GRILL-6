export function TarjetaPedido({ pedido, onCambiarEstado }) {
    const card = document.createElement('div');
    
    card.className = `p-5 rounded-2xl border flex flex-col justify-between h-full transition-all shadow-xl glass-card relative overflow-hidden ${
        pedido.estado === 'Pendiente' 
            ? 'border-purple-500/30 hover:border-purple-500/50' 
            : 'border-emerald-500/30 hover:border-emerald-500/50'
    }`;

    card.innerHTML = `
        <div class="space-y-3 relative z-10">
            <div class="flex justify-between items-center gap-2">
                <span class="text-[10px] font-mono px-2.5 py-1 rounded-lg font-bold bg-white/5 text-slate-300 border border-white/10">
                    #ID ${pedido.id}
                </span>
                <span class="text-[10px] font-extrabold px-2.5 py-1 rounded-lg tracking-wider uppercase ${
                    pedido.estado === 'Pendiente' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }">
                    ${pedido.estado}
                </span>
            </div>
            <div class="min-w-0">
                <h3 class="font-extrabold text-sm text-white truncate uppercase tracking-tight">${pedido.cliente_nombre}</h3>
                <p class="text-xs text-slate-400 flex items-center gap-1 mt-1 font-medium">
                    <span>📍</span> <span class="truncate">T: ${pedido.torre_bloque} - Apt: ${pedido.apartamento}</span>
                </p>
                <p class="text-xs text-slate-400 flex items-center gap-1 font-medium">
                    <span>📞</span> <span>${pedido.telefono}</span>
                </p>
            </div>
            
            <div class="pt-3 border-t border-white/10 text-xs space-y-1.5">
                <p class="flex justify-between"><span class="text-slate-400 font-medium">Método:</span> <span class="text-slate-200 font-bold">${pedido.tipo_pago}</span></p>
                ${pedido.tipo_pago === 'Efectivo' ? `<p class="flex justify-between"><span class="text-slate-400 font-medium">Cambio:</span> <span class="text-purple-300 font-bold font-mono">$${pedido.cambio}</span></p>` : ''}
                ${pedido.observaciones ? `<p class="italic text-slate-300 bg-white/5 p-2 rounded-xl mt-2 border border-white/10 break-all text-[11px]">"${pedido.observaciones}"</p>` : ''}
            </div>
        </div>
        
        <div class="mt-4 pt-3 border-t border-white/10 flex gap-2 relative z-10">
            ${pedido.estado === 'Pendiente' ? `
                <button class="flex-1 btn-purple-primary text-xs py-2.5 font-extrabold transition-all cursor-pointer uppercase tracking-wider shadow-md" data-action="preparar">
                    Preparar
                </button>
            ` : `
                <button class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs py-2.5 rounded-xl transition-all cursor-pointer uppercase tracking-wider shadow-md" data-action="entregar">
                    Entregar
                </button>
            `}
            <button class="bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-300 font-bold text-xs py-2.5 px-3 rounded-xl transition-all cursor-pointer uppercase tracking-wider" data-action="cancelar">
                CANCELAR
            </button>
        </div>
    `;
    
    // Listeners intactos
    card.querySelector('[data-action="cancelar"]').addEventListener('click', () => onCambiarEstado(pedido.id, 'Cancelado'));
    const btnPrincipal = card.querySelector('[data-action="preparar"]') || card.querySelector('[data-action="entregar"]');
    if (btnPrincipal) {
        btnPrincipal.addEventListener('click', () => {
            const nuevoEstado = pedido.estado === 'Pendiente' ? 'En preparación' : 'Entregado';
            onCambiarEstado(pedido.id, nuevoEstado);
        });
    }

    return card;
}