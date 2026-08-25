import api from '../../services/api.js';
import { CardMetrica } from './modules/CardMetrica.js';
import { GraficoProgreso } from './modules/GraficoProgreso.js';
import { SeccionAnalitica } from './modules/SeccionAnalitica.js';

export async function renderEstadisticas() {
    const container = document.createElement('div');
    container.className = 'space-y-8 w-full max-w-7xl mx-auto';

    container.innerHTML = `
        <header class="glass-panel p-6 md:p-8 rounded-3xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
            <div class="absolute -right-10 -bottom-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div>
                <span class="px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-purple-300 bg-purple-500/10 border border-purple-500/20 rounded-full inline-block mb-2">Módulo Financiero & Analítico</span>
                <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-transparent uppercase bg-linear-to-r from-white via-slate-100 to-purple-200 bg-clip-text">Métricas de Rendimiento</h1>
                <p class="text-xs text-slate-400 mt-1 font-medium">Resumen financiero, logístico y residencial de House Grill 6 en tiempo real.</p>
            </div>
            <div class="flex items-center gap-2 glass-panel px-4 py-2 rounded-2xl border border-white/10 shrink-0">
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span class="text-xs font-bold text-slate-200 uppercase tracking-wider">Métricas en Vivo</span>
            </div>
        </header>

        <div id="loader-estadisticas" class="glass-panel p-12 rounded-3xl border border-white/10 text-center text-purple-300 text-xs font-mono animate-pulse">
            Compilando analíticas y métricas del sistema...
        </div>

        <div id="contenido-estadisticas" class="hidden space-y-8">
            <div id="contenedor-secciones" class="space-y-8"></div>
            <div class="space-y-4 pt-6 border-t border-white/10">
                <div class="border-l-2 border-purple-500 pl-3">
                    <h2 class="text-xs font-extrabold text-purple-200 tracking-wider uppercase">Diagnósticos y Proporciones</h2>
                    <p class="text-xs text-slate-400 mt-0.5 font-medium">Rotación de combos, flujos de bloques residenciales y recurrencia de consumo.</p>
                </div>
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6" id="grid-graficos"></div>
            </div>
        </div>
    `;

    const loader = container.querySelector('#loader-estadisticas');
    const contenido = container.querySelector('#contenido-estadisticas');
    const contenedorSecciones = container.querySelector('#contenedor-secciones');
    const gridGraficos = container.querySelector('#grid-graficos');

    async function cargarAnaliticas() {
        try {
            const data = await api.get('/estadisticas');

            const seccionesConfig = [
                { 
                    titulo: 'Gestión Financiera', 
                    descripcion: 'Auditoría de ingresos.', 
                    metrics: [
                        { titulo: 'Ingresos Totales', valor: `$${(data.ingresos_totales || 0).toFixed(2)}`, icono: `<svg class="w-5 h-5 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`, color: 'text-purple-200', bgIcono: 'bg-purple-500/20 border-purple-500/30' }, 
                        { titulo: 'Ventas Efectivo', valor: `$${(data.ingresos_efectivo || 0).toFixed(2)}`, icono: `<svg class="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="12" x="2" y="6" rx="2"></rect><circle cx="12" cy="12" r="2"></circle><path d="M6 12h.01M18 12h.01"></path></svg>`, color: 'text-slate-100', bgIcono: 'bg-white/5 border-white/10' }, 
                        { titulo: 'Ventas Transferencia', valor: `$${(data.ingresos_transferencia || 0).toFixed(2)}`, icono: `<svg class="w-5 h-5 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"></rect><path d="M12 18h.01"></path></svg>`, color: 'text-purple-300', bgIcono: 'bg-purple-950/40 border-purple-500/20' }
                    ] 
                },
                { 
                    titulo: 'Control Operativo', 
                    descripcion: 'Métricas de comandas.', 
                    metrics: [
                        { titulo: 'Ticket Promedio', valor: `$${(data.ticket_promedio || 0).toFixed(2)}`, icono: `<svg class="w-5 h-5 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`, color: 'text-purple-200', bgIcono: 'bg-purple-500/20 border-purple-500/30' }, 
                        { titulo: 'Pedidos Efectivos', valor: data.pedidos_entregados || 0, icono: `<svg class="w-5 h-5 text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`, color: 'text-emerald-400', bgIcono: 'bg-emerald-500/20 border-emerald-500/30' }, 
                        { titulo: 'Cambio en Ruta', valor: `$${(data.cambio_en_ruta || 0).toFixed(2)}`, icono: `<svg class="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14v10Z"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg>`, color: 'text-slate-200', bgIcono: 'bg-white/5 border-white/10' }
                    ] 
                },
                { 
                    titulo: 'Demanda Residencial', 
                    descripcion: 'Análisis de bloques y horarios.', 
                    metrics: [
                        { titulo: 'Bloque Mayor Demanda', valor: data.zona_pico || 'N/A', icono: `<svg class="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"></rect><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"></path></svg>`, color: 'text-slate-100', bgIcono: 'bg-white/5 border-white/10' }, 
                        { titulo: 'Hora Pico', valor: data.hora_pico || 'N/A', icono: `<svg class="w-5 h-5 text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`, color: 'text-amber-300', bgIcono: 'bg-amber-500/20 border-amber-500/30' }, 
                        { titulo: 'Órdenes Canceladas', valor: data.pedidos_cancelados || 0, icono: `<svg class="w-5 h-5 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`, color: 'text-rose-400', bgIcono: 'bg-rose-500/20 border-rose-500/30' }
                    ] 
                }
            ];

            const tabContainer = document.createElement('div');
            tabContainer.className = 'flex gap-2 p-1.5 glass-panel rounded-2xl border border-white/10 mb-6 overflow-x-auto';
            
            const activeTabClass = 'px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl bg-purple-500/20 text-purple-200 border border-purple-500/30 shadow-md transition-all cursor-pointer';
            const inactiveTabClass = 'px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl border border-transparent text-slate-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer';

            seccionesConfig.forEach((sec, i) => {
                const btn = document.createElement('button');
                btn.className = i === 0 ? activeTabClass : inactiveTabClass;
                btn.textContent = sec.titulo;
                
                const secEl = SeccionAnalitica({ titulo: sec.titulo, descripcion: sec.descripcion });
                if (i !== 0) secEl.classList.add('hidden');
                
                btn.onclick = () => {
                    contenedorSecciones.querySelectorAll('section').forEach(s => s.classList.add('hidden'));
                    tabContainer.querySelectorAll('button').forEach(b => {
                        b.className = inactiveTabClass;
                    });
                    secEl.classList.remove('hidden');
                    btn.className = activeTabClass;
                };

                sec.metrics.forEach(m => secEl.querySelector('.id-grid-cards').appendChild(CardMetrica(m)));
                tabContainer.appendChild(btn);
                contenedorSecciones.appendChild(secEl);
            });

            contenedorSecciones.prepend(tabContainer);

            // Inyecciones de Gráficos de Progreso con paletas estilizadas
            gridGraficos.appendChild(GraficoProgreso({
                titulo: 'Top Combos y Platos',
                descripcion: 'Platos con mayor índice de rotación en la parrilla.',
                items: (data.productos_mas_vendidos || []).map(p => ({ nombre: p.nombre, valor: p.total_vendido, etiquetaValor: `${p.total_vendido} u.` })),
                deColor: 'from-purple-600', aColor: 'to-purple-400'
            }));

            gridGraficos.appendChild(GraficoProgreso({
                titulo: 'Clientes Frecuentes',
                descripcion: 'Residentes con mayor frecuencia de pedidos acumulada.',
                items: (data.clientes_frecuentes || []).map(c => ({ nombre: c.cliente_nombre, valor: c.total_pedidos, etiquetaValor: `${c.total_pedidos} pedidos` })),
                deColor: 'from-indigo-600', aColor: 'to-purple-500'
            }));

            gridGraficos.appendChild(GraficoProgreso({
                titulo: 'Flujo de Entregas por Torres',
                descripcion: 'Distribución geográfica del volumen de despachos.',
                items: (data.ranking_torres || []).map(t => ({ nombre: `Torre / Bloque ${t.torre_bloque}`, valor: t.total_pedidos, etiquetaValor: `${t.total_pedidos} ped.` })),
                deColor: 'from-amber-600', aColor: 'to-yellow-500'
            }));

            gridGraficos.appendChild(GraficoProgreso({
                titulo: 'Alerta de Inventario Crítico',
                descripcion: 'Insumos de cocina con stock crítico (igual o inferior a 10 unidades).',
                items: (data.stock_critico || []).map(s => ({ nombre: s.nombre, valor: s.stock === 0 ? 0.1 : s.stock, etiquetaValor: `${s.stock} und.` })),
                deColor: 'from-rose-600', aColor: 'to-rose-400'
            }));

            loader.classList.add('hidden');
            contenido.classList.remove('hidden');
        } catch (error) {
            console.error('Error al desplegar gráficos analíticos:', error);
            loader.textContent = 'Hubo un error de red o de base de datos al renderizar analíticas.';
        }
    }

    await cargarAnaliticas();
    return container;
}