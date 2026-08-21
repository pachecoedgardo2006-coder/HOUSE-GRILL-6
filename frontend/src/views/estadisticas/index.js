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
            🔥 Encendiendo motores y compilando analíticas de la parrilla...
        </div>

        <div id="contenido-estadisticas" class="hidden space-y-8">
            <div id="contenedor-secciones" class="space-y-8"></div>
            <div class="space-y-4 pt-6 border-t border-white/10">
                <div class="border-l-2 border-purple-500 pl-3">
                    <h2 class="text-xs font-extrabold text-purple-200 tracking-wider uppercase">📊 Diagnósticos y Proporciones</h2>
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
                    titulo: '💰 Gestión Financiera', 
                    descripcion: 'Auditoría de ingresos.', 
                    metrics: [
                        { titulo: 'Ingresos Totales', valor: `$${(data.ingresos_totales || 0).toFixed(2)}`, icono: '🔥', color: 'text-purple-200', bgIcono: 'bg-purple-500/20 border-purple-500/30 text-purple-300' }, 
                        { titulo: 'Ventas Efectivo', valor: `$${(data.ingresos_efectivo || 0).toFixed(2)}`, icono: '💵', color: 'text-slate-100', bgIcono: 'bg-white/5 border-white/10 text-slate-300' }, 
                        { titulo: 'Ventas Transferencia', valor: `$${(data.ingresos_transferencia || 0).toFixed(2)}`, icono: '📱', color: 'text-purple-300', bgIcono: 'bg-purple-950/40 border-purple-500/20 text-purple-300' }
                    ] 
                },
                { 
                    titulo: '📦 Control Operativo', 
                    descripcion: 'Métricas de comandas.', 
                    metrics: [
                        { titulo: 'Ticket Promedio', valor: `$${(data.ticket_promedio || 0).toFixed(2)}`, icono: '🎟️', color: 'text-purple-200', bgIcono: 'bg-purple-500/20 border-purple-500/30 text-purple-300' }, 
                        { titulo: 'Pedidos Efectivos', valor: data.pedidos_entregados || 0, icono: '✅', color: 'text-emerald-400', bgIcono: 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300' }, 
                        { titulo: 'Cambio en Ruta', valor: `$${(data.cambio_en_ruta || 0).toFixed(2)}`, icono: '🛵', color: 'text-slate-200', bgIcono: 'bg-white/5 border-white/10 text-slate-300' }
                    ] 
                },
                { 
                    titulo: '🏢 Demanda Residencial', 
                    descripcion: 'Análisis de bloques y horarios.', 
                    metrics: [
                        { titulo: 'Bloque Mayor Demanda', valor: data.zona_pico || 'N/A', icono: '🏢', color: 'text-slate-100', bgIcono: 'bg-white/5 border-white/10 text-slate-300' }, 
                        { titulo: 'Hora Pico', valor: data.hora_pico || 'N/A', icono: '⏰', color: 'text-amber-300', bgIcono: 'bg-amber-500/20 border-amber-500/30 text-amber-300' }, 
                        { titulo: 'Órdenes Canceladas', valor: data.pedidos_cancelados || 0, icono: '❌', color: 'text-rose-400', bgIcono: 'bg-rose-500/20 border-rose-500/30 text-rose-300' }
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
                titulo: '🍔 Top Combos y Caseritas',
                descripcion: 'Platos con mayor índice de rotación en la parrilla.',
                items: (data.productos_mas_vendidos || []).map(p => ({ nombre: p.nombre, valor: p.total_vendido, etiquetaValor: `${p.total_vendido} u.` })),
                deColor: 'from-purple-600', aColor: 'to-purple-400'
            }));

            gridGraficos.appendChild(GraficoProgreso({
                titulo: '👑 Clientes Frecuentes',
                descripcion: 'Residentes con mayor frecuencia de pedidos acumulada.',
                items: (data.clientes_frecuentes || []).map(c => ({ nombre: c.cliente_nombre, valor: c.total_pedidos, etiquetaValor: `${c.total_pedidos} pedidos` })),
                deColor: 'from-indigo-600', aColor: 'to-purple-500'
            }));

            gridGraficos.appendChild(GraficoProgreso({
                titulo: '🏢 Flujo de Entregas por Torres',
                descripcion: 'Distribución geográfica del volumen de despachos.',
                items: (data.ranking_torres || []).map(t => ({ nombre: `Torre / Bloque ${t.torre_bloque}`, valor: t.total_pedidos, etiquetaValor: `${t.total_pedidos} ped.` })),
                deColor: 'from-amber-600', aColor: 'to-yellow-500'
            }));

            gridGraficos.appendChild(GraficoProgreso({
                titulo: '🚨 Alerta de Inventario Crítico',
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