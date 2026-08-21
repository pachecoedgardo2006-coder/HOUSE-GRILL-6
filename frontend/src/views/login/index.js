import api from '../../services/api.js';

export async function renderLogin() {
    const container = document.createElement('div');
    container.className = 'flex items-center justify-center min-h-screen w-full p-4 relative z-10';

    container.innerHTML = `
        <div class="w-full max-w-md p-8 glass-panel border border-white/15 rounded-3xl shadow-2xl relative overflow-hidden backdrop-blur-2xl">
            <!-- Glow FX interno -->
            <div class="absolute -right-16 -top-16 w-36 h-36 bg-purple-500/20 rounded-full blur-2xl pointer-events-none"></div>
            <div class="absolute -left-16 -bottom-16 w-36 h-36 bg-purple-700/10 rounded-full blur-2xl pointer-events-none"></div>

            <header class="mb-8 text-center relative z-10">
                <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 text-2xl shadow-lg border border-purple-400/30" style="background: linear-gradient(135deg, #a56abd 0%, #6e3482 100%);">
                    🔥
                </div>
                <h1 class="text-3xl font-black tracking-tight uppercase bg-linear-to-r from-white via-slate-100 to-purple-200 bg-clip-text text-transparent">HOUSE GRILL 6</h1>
                <p class="text-xs text-purple-300 mt-2 font-bold uppercase tracking-widest">Acceso Administrativo</p>
            </header>

            <form id="login-form" class="space-y-4 relative z-10">
                <div>
                    <label class="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">Usuario</label>
                    <input type="text" id="username" placeholder="USUARIO" required
                        class="w-full glass-input p-3.5 text-xs font-black uppercase focus:outline-none placeholder:text-slate-600">
                </div>
                <div>
                    <label class="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">Contraseña</label>
                    <input type="password" id="password" placeholder="CONTRASEÑA" required
                        class="w-full glass-input p-3.5 text-xs font-black uppercase focus:outline-none placeholder:text-slate-600">
                </div>
                <button type="submit" 
                    class="w-full btn-purple-primary py-4 text-xs font-black uppercase tracking-widest mt-2 cursor-pointer shadow-lg shadow-purple-900/40">
                    Ingresar al Sistema
                </button>
            </form>
            <div id="login-error" class="hidden mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-center text-xs font-bold text-rose-300 uppercase tracking-wider"></div>
        </div>
    `;

    const form = container.querySelector('#login-form');
    const errorDiv = container.querySelector('#login-error');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = container.querySelector('#username').value;
        const password = container.querySelector('#password').value;

        try {
            const { token } = await api.post('/auth/login', { username, password });
            sessionStorage.setItem('token', token);
            window.location.hash = '#estadisticas'; // Redirigir tras login
        } catch (err) {
            errorDiv.textContent = 'Acceso denegado: Credenciales incorrectas';
            errorDiv.classList.remove('hidden');
        }
    });

    return container;
}