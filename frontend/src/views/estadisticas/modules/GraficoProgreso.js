export function GraficoProgreso({ titulo, descripcion, items, deColor, aColor }) {
    const container = document.createElement('div');
    container.className = 'glass-card border border-white/10 rounded-3xl p-6 shadow-xl space-y-4';
    container.innerHTML = `
        <div>
            <h2 class="text-base font-extrabold tracking-tight text-white uppercase">${titulo}</h2>
            <p class="text-xs text-slate-400 font-medium">${descripcion}</p>
        </div>
        <div class="space-y-4 pt-2" id="items-container"></div>
    `;

    const itemsContainer = container.querySelector('#items-container');
    if (!items || items.length === 0) {
        itemsContainer.innerHTML = `<p class="text-xs text-slate-500 py-6 text-center font-medium">Sin datos para reportar.</p>`;
        return container;
    }

    const maxVal = Math.max(...items.map(i => i.valor), 1);

    items.forEach(item => {
        const porcentaje = (item.valor / maxVal) * 100;
        const row = document.createElement('div');
        row.className = 'space-y-1.5';
        row.innerHTML = `
            <div class="flex justify-between text-xs gap-4">
                <span class="font-bold text-slate-200 truncate">${item.nombre}</span>
                <span class="text-purple-300 font-bold shrink-0 font-mono text-xs">${item.etiquetaValor}</span>
            </div>
            <div class="w-full bg-white/5 rounded-full h-3 overflow-hidden border border-white/10">
                <div class="bg-linear-to-r ${deColor} ${aColor} h-3 rounded-full transition-all duration-700 shadow-sm" style="width: 0%"></div>
            </div>
        `;
        
        setTimeout(() => {
            const bar = row.querySelector('.bg-linear-to-r');
            if (bar) bar.style.width = `${porcentaje}%`;
        }, 50);

        itemsContainer.appendChild(row);
    });

    return container;
}