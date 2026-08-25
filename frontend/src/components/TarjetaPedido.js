export function TarjetaPedido({ pedido, onCambiarEstado }) {
    const card = document.createElement('div');
    
    card.className = `p-5 rounded-2xl border flex flex-col justify-between h-full transition-all shadow-xl glass-card relative overflow-hidden ${
        pedido.estado === 'Pendiente' 
            ? 'border-purple-500/30 hover:border-purple-500/50' 
            : 'border-emerald-500/30 hover:border-emerald-500/50'
    }`;

    const items = pedido.items || [];

    card.innerHTML = `
        <div class="space-y-3.5 relative z-10">
            <!-- Header de la Tarjeta -->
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

            <!-- Datos del Cliente -->
            <div class="min-w-0">
                <h3 class="font-extrabold text-sm text-white truncate uppercase tracking-tight">${pedido.cliente_nombre}</h3>
                <p class="text-xs text-slate-400 flex items-center gap-1.5 mt-1 font-medium">
                    <svg class="w-3.5 h-3.5 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    <span class="truncate">T: ${pedido.torre_bloque} - Apt: ${pedido.apartamento}</span>
                </p>
                <p class="text-xs text-slate-400 flex items-center gap-1.5 font-medium mt-0.5">
                    <svg class="w-3.5 h-3.5 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                    <span>${pedido.telefono}</span>
                </p>
            </div>

            <!-- Listado de Productos Pedidos (Comanda) -->
            <div class="pt-3 border-t border-white/10 space-y-2">
                <div class="flex items-center justify-between">
                    <span class="text-[11px] font-extrabold text-purple-300 uppercase tracking-wider">Comanda / Pedido:</span>
                    <span class="text-[10px] font-bold text-slate-400 uppercase">${items.reduce((sum, it) => sum + (it.cantidad || 1), 0)} u.</span>
                </div>
                <div class="space-y-1.5 max-h-36 overflow-y-auto custom-scrollbar pr-0.5">
                    ${items.length > 0 ? items.map(it => `
                        <div class="flex items-center justify-between bg-white/5 px-2.5 py-1.5 rounded-xl border border-white/5 text-xs">
                            <div class="flex items-center gap-2 min-w-0 flex-1 pr-2">
                                <span class="font-mono font-black text-purple-200 bg-purple-950/70 px-1.5 py-0.5 rounded-md border border-purple-500/30 text-[11px] shrink-0">
                                    ${it.cantidad}x
                                </span>
                                <span class="text-white font-bold uppercase truncate text-[11px]" title="${it.nombre}">
                                    ${it.nombre}
                                </span>
                            </div>
                            <span class="text-purple-300 font-mono text-[11px] font-semibold shrink-0">
                                $${(Number(it.precio_historico || it.precio || 0) * (it.cantidad || 1)).toFixed(2)}
                            </span>
                        </div>
                    `).join('') : `
                        <p class="text-[11px] text-slate-500 italic py-1">Sin items registrados</p>
                    `}
                </div>
            </div>
            
            <!-- Detalles de Pago -->
            <div class="pt-3 border-t border-white/10 text-xs space-y-1.5">
                <div class="flex justify-between items-center">
                    <span class="text-slate-400 font-medium">Total:</span>
                    <span class="text-white font-black font-mono text-sm">$${Number(pedido.total || 0).toFixed(2)}</span>
                </div>
                <p class="flex justify-between"><span class="text-slate-400 font-medium">Método:</span> <span class="text-slate-200 font-bold">${pedido.tipo_pago}</span></p>
                ${pedido.tipo_pago === 'Efectivo' ? `<p class="flex justify-between"><span class="text-slate-400 font-medium">Cambio:</span> <span class="text-purple-300 font-bold font-mono">$${Number(pedido.cambio || 0).toFixed(2)}</span></p>` : ''}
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