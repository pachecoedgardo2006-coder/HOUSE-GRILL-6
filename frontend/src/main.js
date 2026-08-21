// Diccionario que mapea la ruta (hash) con su respectiva función generadora del DOM
// Convertido a funciones que ejecutan importaciones dinámicas (Lazy Loading)
const routes = {
    '#login': () => import('./views/login/index.js').then(m => m.renderLogin),
    '#estadisticas': () => import('./views/estadisticas/index.js').then(m => m.renderEstadisticas),
    '#pedidos': () => import('./views/pedidos/index.js').then(m => m.renderPedidos),
    '#inventario': () => import('./views/inventario/index.js').then(m => m.renderInventario),
    '#historial': () => import('./views/historial/index.js').then(m => m.renderHistorial),
    // Vistas públicas de cliente final (sin JWT, sin sidebar admin)
    '#/menu': () => import('./views/menu/index.js').then(m => m.renderMenu),
    '#/carrito': () => import('./views/carrito/index.js').then(m => m.renderCarrito),
    '#/checkout': () => import('./views/checkout/index.js').then(m => m.renderCheckout),
    '#/confirmacion': () => import('./views/confirmacion/index.js').then(m => m.renderConfirmacion)
};

// Rutas públicas de cliente final: el guard de JWT y el sidebar admin las excluyen explícitamente.
// No se toca ni se debilita la protección existente para las vistas admin (#pedidos, #inventario, etc.)
const RUTAS_PUBLICAS = ['#/menu', '#/carrito', '#/checkout', '#/confirmacion'];

/**
 * Determina si un hash corresponde a una ruta pública, ignorando cualquier query string
 * que venga anexado (ej. "#/confirmacion?estado=pagado" -> "#/confirmacion").
 */
function esRutaPublica(hash) {
    const hashBase = hash.split('?')[0];
    return RUTAS_PUBLICAS.includes(hashBase);
}

/**
 * Orquestador de navegación asíncrona SPA con soporte de URL (Hash)
 */
async function router() { 
    const appContainer = document.getElementById('app');
    if (!appContainer) return;

    const sidebar = document.getElementById('sidebar');

    // 1. Obtener el token y la ruta actual
    const token = sessionStorage.getItem('token');
    const currentHash = window.location.hash || '#estadisticas';
    const rutaPublica = esRutaPublica(currentHash);

    if (currentHash === '#login' || rutaPublica) {
        sidebar.classList.add('hidden'); // Ocultar (login y vistas públicas de cliente no llevan sidebar admin)
        appContainer.parentElement.classList.remove('flex'); // Ajustar layout
    } else {
        sidebar.classList.remove('hidden'); // Mostrar
        appContainer.parentElement.classList.add('flex'); // Restaurar layout
    }

    // Si no hay token y no intenta entrar a login NI a una ruta pública, forzar redirección.
    // El guard de JWT sigue intacto para todas las vistas admin; solo se agrega esta excepción.
    if (!token && currentHash !== '#login' && !rutaPublica) {
        window.location.hash = '#login';
        return;
    }

    // Si tiene token e intenta entrar a login, redirigir a inicio
    if (token && currentHash === '#login') {
        window.location.hash = '#estadisticas';
        return;
    }
    
    // 2. Obtener la vista correspondiente o usar estadísticas como fallback seguro
    // (hashBase permite resolver rutas públicas con query string, ej. #/confirmacion?estado=pagado)
    const hashBase = currentHash.split('?')[0];
    const getViewLoader = routes[hashBase] || routes['#estadisticas'];

    try {
        // Renderizamos un esqueleto de carga temporal rápido y limpio en el DOM principal
        appContainer.innerHTML = `
            <div class="flex flex-col items-center justify-center min-h-[50vh] text-purple-300 gap-3 animate-pulse">
                <div class="w-10 h-10 border-2 border-purple-500/20 border-t-purple-400 rounded-full animate-spin shadow-[0_0_15px_rgba(165,106,189,0.3)]"></div>
                <span class="text-xs font-semibold tracking-wider text-purple-200/80">🔥 Encendiendo parrilla...</span>
            </div>
        `;

        // 3. Ejecutar de forma asíncrona la inicialización de la vista (Axios Fetches internos)
        const renderView = await getViewLoader();
        const viewNode = await renderView();

        // 4. Limpieza absoluta e inyección segura del nuevo nodo estructurado
        appContainer.innerHTML = '';
        appContainer.appendChild(viewNode);

        // 5. Sincronizar el estado de los estilos activos de Tailwind en el Sidebar
        actualizarSidebar(currentHash);

    } catch (error) {
        console.error(`Error crítico cargando la vista [${currentHash}]:`, error);
        appContainer.innerHTML = `
            <div class="p-6 glass-card border border-red-500/30 bg-red-950/20 rounded-2xl text-red-400 text-center font-medium text-xs tracking-wide max-w-xl mx-auto mt-12 shadow-2xl backdrop-blur-xl">
                ⚠️ Error de enlace o conectividad con el servidor de comanda.
            </div>
        `;
    }
}

/**
 * Actualiza dinámicamente las clases del Sidebar según la vista activa
 * @param {string} activeHash - Hash actual de la aplicación
 */
function actualizarSidebar(activeHash) {
    // Convertimos el hash (#pedidos) al formato guardado en data-view (pedidos) para hacer match
    const viewName = activeHash.replace('#', '');
    
    document.querySelectorAll('#sidebar-nav .nav-btn').forEach(btn => {
        if (btn.getAttribute('data-view') === viewName) {
            // Sincronización ajustada al diseño Dark Premium Púrpura mediante la clase .active y estilos Neón
            btn.classList.add('active');
            btn.classList.remove('text-slate-400', 'hover:bg-white/5');
        } else {
            btn.classList.remove('active');
            btn.classList.add('text-slate-400', 'hover:bg-white/5');
        }
    });
}

// Inicialización de Eventos y Listeners del Navegador
document.addEventListener('DOMContentLoaded', () => {
    const sidebarNav = document.getElementById('sidebar-nav');

    if (sidebarNav) {
        // Delegación de eventos de clic optimizada sobre el menú de navegación lateral
        sidebarNav.addEventListener('click', (e) => {
            const button = e.target.closest('.nav-btn');
            if (!button) return;

            const targetView = button.getAttribute('data-view');
            
            // En vez de inyectar directamente, mutamos la URL. El evento hashchange hará el resto.
            window.location.hash = `#${targetView}`;
        });
    }

    // Escuchar cambios de ruta cuando el usuario navega o presiona botones de retroceso
    window.addEventListener('hashchange', router);

    // Carga inicial al abrir el Dashboard por primera vez
    router();
});