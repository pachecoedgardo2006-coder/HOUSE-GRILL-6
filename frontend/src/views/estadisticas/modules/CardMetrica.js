export function CardMetrica({ titulo, valor, icono, color, bgIcono }) {
    // Lógica para formatear números con comas y puntos
    let valorDisplay = valor;
    
    // Detectamos si el valor es un número o un string que representa dinero
    const esPrecio = titulo.toLowerCase().includes('ingresos') || 
                     titulo.toLowerCase().includes('total') || 
                     titulo.toLowerCase().includes('promedio') || 
                     titulo.toLowerCase().includes('cambio');

    if (esPrecio && typeof valor === 'string') {
        // Limpiamos el símbolo de moneda para convertir a número
        const numeroLimpio = parseFloat(valor.replace('$', '').replace(/,/g, ''));
        
        if (!isNaN(numeroLimpio)) {
            // Aplicamos formato colombiano (puntos para miles, coma para decimales)
            valorDisplay = '$' + numeroLimpio.toLocaleString('es-CO', { 
                minimumFractionDigits: 2, 
                maximumFractionDigits: 2 
            });
        }
    }

    const card = document.createElement('div');
    card.className = 'glass-card border border-white/10 hover:border-purple-500/40 rounded-2xl p-5 shadow-xl transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-between min-w-0 group relative overflow-hidden';
    card.innerHTML = `
        <div class="absolute -right-8 -top-8 w-20 h-20 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-all pointer-events-none"></div>
        <div class="min-w-0 flex-1 pr-3 relative z-10">
            <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider truncate">${titulo}</p>
            <h3 class="text-2xl font-black ${color} mt-1.5 tracking-tight truncate">${valorDisplay}</h3>
        </div>
        <span class="${bgIcono} p-3 rounded-2xl border shrink-0 transition-transform duration-300 group-hover:scale-110 shadow-inner relative z-10 inline-flex items-center justify-center">${icono}</span>
    `;
    return card;
}