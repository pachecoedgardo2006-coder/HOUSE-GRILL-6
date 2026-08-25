// frontend/src/views/historial/index.js
import api from '../../services/api.js';
import { showToast } from '../../components/Toast.js';
import { FilaHistorial } from './modules/FilaHistorial.js';

export async function renderHistorial() {
    const container = document.createElement('div');
    container.className = 'p-6 sm:p-8 space-y-8 min-h-screen text-slate-100 relative z-10 max-w-7xl mx-auto';

    // Estado local para paginación
    let pedidosTotales = [];
    let paginaActual = 1;
    const ELEMENTOS_POR_PAGINA = 20;

    container.innerHTML = `
        <!-- HEADER DE SECCIÓN -->
        <header class="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-white/5 gap-4">
            <div>
                <div class="flex items-center gap-2">
                    <span class="inline-block w-2.5 h-2.5 rounded-full bg-purple-400 shadow-[0_0_12px_#a56abd]"></span>
                    <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-sans">Historial de Pedidos</h1>
                </div>
                <p class="text-xs text-slate-400 mt-1 font-medium tracking-wide">Auditoría avanzada de comandas.</p>
            </div>
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-950/40 border border-purple-500/20 text-purple-300 text-xs font-semibold backdrop-blur-md">
                <svg class="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                <span>Bitácora Central</span>
            </div>
        </header>

        <!-- CONTENEDOR PRINCIPAL -->
        <section class="glass-panel rounded-3xl border border-white/10 overflow-hidden shadow-2xl backdrop-blur-xl bg-slate-950/40">
            <!-- FILTROS Y HEADER -->
            <div class="p-5 border-b border-white/5 flex flex-col xl:flex-row gap-4 justify-between items-stretch xl:items-center bg-white/1">
                <div class="flex items-center justify-between sm:justify-start gap-3">
                    <h2 class="text-sm font-bold text-purple-300 tracking-wide flex items-center gap-2">
                        <svg class="w-4 h-4 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                        Órdenes Archivadas
                    </h2>
                    <span id="contador-historial" class="text-xs font-mono bg-purple-950/50 px-3 py-1 text-purple-200 border border-purple-500/20 rounded-full font-bold shadow-inner">0 PEDIDOS</span>
                </div>
                
                <form id="form-filtro-avanzado" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 items-center gap-2.5 bg-slate-900/80 p-3 rounded-2xl border border-white/10 shadow-lg">
                    <input type="date" id="filtro-desde" title="Fecha Inicial" class="glass-input px-3 py-2 text-xs text-slate-200 focus:outline-none font-mono w-full cursor-pointer scheme:dark">
                    <input type="date" id="filtro-hasta" title="Fecha Final" class="glass-input px-3 py-2 text-xs text-slate-200 focus:outline-none font-mono w-full cursor-pointer scheme:dark">
                    
                    <select id="filtro-ubicacion" class="glass-input px-3 py-2 text-xs text-slate-200 focus:outline-none font-medium cursor-pointer w-full bg-slate-900 appearance-none">
                        <option value="" class="bg-slate-900 text-slate-200 py-1">Todas las Ubicaciones</option>
                        <!-- Las opciones se cargarán aquí dinámicamente -->
                    </select>

                    <select id="filtro-estado" class="glass-input px-3 py-2 text-xs text-slate-200 focus:outline-none font-medium cursor-pointer w-full bg-slate-900 appearance-none">
                        <option value="" class="bg-slate-900 text-slate-200 py-1">Todos los Estados</option>
                        <option value="Entregado" class="bg-slate-900 text-slate-200 py-1">Entregado</option>
                        <option value="Cancelado" class="bg-slate-900 text-slate-200 py-1">Cancelado</option>
                    </select>

                    <div class="flex items-center gap-2 w-full col-span-1 sm:col-span-2 lg:col-span-1">
                        <button type="submit" class="flex-1 btn-purple-primary py-2 px-4 text-xs font-bold tracking-wide shadow-md cursor-pointer hover:scale-[1.02] active:scale-95 transition-all">
                            Filtrar
                        </button>
                        <button type="button" id="btn-limpiar-filtro" title="Limpiar filtros" class="text-slate-400 hover:text-purple-300 text-sm p-2 font-bold cursor-pointer transition rounded-xl hover:bg-white/10 border border-transparent hover:border-white/10">
                            ✕
                        </button>
                    </div>
                </form>
            </div>

            <!-- TABLA DE RESULTADOS -->
            <div class="overflow-x-auto custom-scrollbar">
                <table class="w-full text-left text-sm border-collapse">
                    <thead>
                        <tr class="border-b border-white/10 bg-white/2 text-purple-300 font-bold text-xs tracking-wider uppercase">
                            <th class="p-4 rounded-l-xl">Pedido</th>
                            <th class="p-4">Residente</th>
                            <th class="p-4">Ubicación</th>
                            <th class="p-4">Productos</th>
                            <th class="p-4 text-right">Total</th>
                            <th class="p-4 text-center">Pago</th>
                            <th class="p-4 text-center rounded-r-xl">Estado</th>
                        </tr>
                    </thead>
                    <tbody id="tabla-cuerpo" class="divide-y divide-white/5">
                        <tr><td colspan="7" class="text-center py-12 text-slate-500 text-xs font-medium tracking-wider">Cargando bitácora...</td></tr>
                    </tbody>
                </table>
            </div>

            <!-- PIE DE TABLA / PAGINACIÓN DINÁMICA -->
            <div id="paginacion-container" class="p-4 border-t border-white/5 bg-white/1 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
                <span id="info-paginacion" class="text-slate-400 font-medium">Mostrando 0 de 0 pedidos</span>
                <div class="flex items-center gap-2">
                    <button id="btn-pagina-anterior" class="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-purple-600/20 text-slate-300 hover:text-white border border-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition font-semibold cursor-pointer">
                        ← Anterior
                    </button>
                    <span id="indicador-pagina" class="px-3 py-1 font-mono text-purple-300 font-bold bg-purple-950/40 rounded-lg border border-purple-500/20">Página 1</span>
                    <button id="btn-pagina-siguiente" class="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-purple-600/20 text-slate-300 hover:text-white border border-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition font-semibold cursor-pointer">
                        Siguiente →
                    </button>
                </div>
            </div>
        </section>
    `;

    const formFiltro = container.querySelector('#form-filtro-avanzado');
    const inputs = {
        desde: container.querySelector('#filtro-desde'),
        hasta: container.querySelector('#filtro-hasta'),
        ubicacion: container.querySelector('#filtro-ubicacion'),
        estado: container.querySelector('#filtro-estado')
    };
    const btnLimpiar = container.querySelector('#btn-limpiar-filtro');
    const tbody = container.querySelector('#tabla-cuerpo');
    const contador = container.querySelector('#contador-historial');

    // Elementos de la paginación
    const infoPaginacion = container.querySelector('#info-paginacion');
    const btnAnt = container.querySelector('#btn-pagina-anterior');
    const btnSig = container.querySelector('#btn-pagina-siguiente');
    const indicadorPagina = container.querySelector('#indicador-pagina');

    async function cargarTorres() {
        const selectUbicacion = container.querySelector('#filtro-ubicacion');
        try {
            const torres = await api.get('/historial/torres');
            torres.forEach(item => {
                const option = document.createElement('option');
                option.value = item.torre_bloque;
                // Formateo del nombre visual si viene muy corto (ej: "2" -> "Torre / Bloque 2")
                option.textContent = item.torre_bloque.length <= 2 ? `Torre ${item.torre_bloque}` : item.torre_bloque;
                option.className = 'bg-slate-900 text-slate-200 py-1';
                selectUbicacion.appendChild(option);
            });
        } catch (error) {
            console.error('No se pudieron cargar las torres:', error);
        }
    }

    function renderizarPagina() {
        tbody.innerHTML = '';

        if (pedidosTotales.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" class="text-center py-12 text-slate-500 text-xs font-bold tracking-wider">No hay resultados.</td></tr>`;
            infoPaginacion.textContent = 'Mostrando 0 de 0 pedidos';
            indicadorPagina.textContent = 'Página 1 de 1';
            btnAnt.disabled = true;
            btnSig.disabled = true;
            return;
        }

        const totalPaginas = Math.ceil(pedidosTotales.length / ELEMENTOS_POR_PAGINA);
        if (paginaActual > totalPaginas) paginaActual = totalPaginas;

        const inicio = (paginaActual - 1) * ELEMENTOS_POR_PAGINA;
        const fin = inicio + ELEMENTOS_POR_PAGINA;
        const pedidosPagina = pedidosTotales.slice(inicio, fin);

        pedidosPagina.forEach(pedido => tbody.appendChild(FilaHistorial({ pedido })));

        const primerItem = inicio + 1;
        const ultimoItem = Math.min(fin, pedidosTotales.length);
        infoPaginacion.textContent = `Mostrando ${primerItem}-${ultimoItem} de ${pedidosTotales.length} pedidos`;
        indicadorPagina.textContent = `Página ${paginaActual} de ${totalPaginas}`;

        btnAnt.disabled = paginaActual === 1;
        btnSig.disabled = paginaActual === totalPaginas;
    }

    async function cargarHistorial() {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center py-12 text-purple-400 text-xs animate-pulse font-medium tracking-wider">Filtrando registros...</td></tr>`;

        try {
            // Creamos un objeto limpio solo con los filtros que tienen valor
            const filtros = {};
            if (inputs.desde.value && inputs.hasta.value) {
                filtros.desde = inputs.desde.value;
                filtros.hasta = inputs.hasta.value;
            }
            if (inputs.ubicacion.value) filtros.ubicacion = inputs.ubicacion.value;
            if (inputs.estado.value) filtros.estado = inputs.estado.value;

            // Construimos la URL solo con los parámetros presentes
            const query = new URLSearchParams(filtros).toString();
            pedidosTotales = await api.get(`/historial${query ? '?' + query : ''}`);

            contador.textContent = `${pedidosTotales.length} PEDIDO${pedidosTotales.length !== 1 ? 'S' : ''}`;
            paginaActual = 1; // Reseteamos a la página 1 tras filtrar
            renderizarPagina();
        } catch (error) {
            showToast('Error al cargar la bitácora.', 'error');
            tbody.innerHTML = `<tr><td colspan="7" class="text-center py-6 text-red-400 text-xs font-bold tracking-wider">Fallo de comunicación.</td></tr>`;
        }
    }

    btnAnt.addEventListener('click', () => {
        if (paginaActual > 1) {
            paginaActual--;
            renderizarPagina();
        }
    });

    btnSig.addEventListener('click', () => {
        const totalPaginas = Math.ceil(pedidosTotales.length / ELEMENTOS_POR_PAGINA);
        if (paginaActual < totalPaginas) {
            paginaActual++;
            renderizarPagina();
        }
    });

    formFiltro.addEventListener('submit', async (e) => {
        e.preventDefault();
        // Validación básica de rango de fechas si se usan ambas
        if ((inputs.desde.value && !inputs.hasta.value) || (!inputs.desde.value && inputs.hasta.value)) {
            showToast('Para filtrar por fecha, selecciona ambos campos.', 'info');
            return;
        }
        await cargarHistorial();
    });

    btnLimpiar.addEventListener('click', async () => {
        formFiltro.reset();
        await cargarHistorial();
    });

    await cargarTorres();
    await cargarHistorial();
    return container;
}