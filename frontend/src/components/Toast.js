export function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = "fixed bottom-5 right-5 z-50 flex flex-col gap-3 pointer-events-none";
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `
        pointer-events-auto min-w-[280px] max-w-sm px-4 py-3.5 rounded-2xl shadow-2xl 
        border glass-panel backdrop-blur-2xl flex items-center justify-between gap-3
        transform translate-y-4 opacity-0 transition-all duration-300 ease-out
    `;

    if (type === 'success') {
        toast.classList.add('border-purple-500/40', 'text-purple-200');
    } else if (type === 'error') {
        toast.classList.add('border-rose-500/40', 'text-rose-300');
    } else {
        toast.classList.add('border-white/10', 'text-slate-200');
    }

    toast.innerHTML = `
        <div class="flex items-center gap-2.5 font-bold text-xs uppercase tracking-wider">
            <span class="text-sm">${type === 'success' ? '🔥' : type === 'error' ? '❌' : 'ℹ️'}</span>
            <p>${message}</p>
        </div>
        <button class="text-slate-400 hover:text-white text-xs font-bold focus:outline-none cursor-pointer p-1">✕</button>
    `;

    toast.querySelector('button').addEventListener('click', () => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
    });

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.remove('opacity-0', 'translate-y-4');
    }, 10);

    setTimeout(() => {
        if (toast.parentNode) {
            toast.classList.add('opacity-0', '-translate-y-2');
            setTimeout(() => toast.remove(), 300);
        }
    }, 4000);
}