export function SeccionAnalitica({ titulo, descripcion }) {
    const section = document.createElement('section');
    section.className = 'space-y-4';
    section.innerHTML = `
        <div class="flex items-center gap-2 border-l-2 border-purple-500 pl-3">
            <div>
                <h2 class="text-xs font-extrabold text-purple-200 tracking-wider uppercase">${titulo}</h2>
                <p class="text-xs text-slate-400 mt-0.5 font-medium">${descripcion}</p>
            </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 id-grid-cards"></div>
    `;
    return section;
}