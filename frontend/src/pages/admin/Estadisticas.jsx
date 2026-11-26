import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    BarChart3,
    CalendarCheck,
    Coins,
    Users,
    LayoutGrid,
    TrendingUp,
    Clock3,
    Star,
    ChevronDown
} from 'lucide-react';
import LayoutAdmin from '../../components/admin/LayoutAdmin';
import './Estadisticas.css';

const INGRESOS_SEMANA = [
    { semana: 'Sem 1', valor: 350000, porcentaje: 58 },
    { semana: 'Sem 2', valor: 430000, porcentaje: 72 },
    { semana: 'Sem 3', valor: 515000, porcentaje: 86 },
    { semana: 'Sem 4', valor: 420000, porcentaje: 70 }
];

const FRANJAS = [
    { rango: '08:00 - 12:00', porcentaje: 12 },
    { rango: '12:00 - 16:00', porcentaje: 18 },
    { rango: '16:00 - 20:00', porcentaje: 42 },
    { rango: '20:00 - 00:00', porcentaje: 28 }
];

function Estadisticas() {
    const [periodo, setPeriodo] = useState('Últimos 30 días');

    const selectorPeriodo = (
        <div className="estadisticas-periodo">
            <CalendarCheck size={17} />
            <select
                value={periodo}
                onChange={(e) => setPeriodo(e.target.value)}
                aria-label="Seleccionar período"
            >
                <option value="Últimos 7 días">Últimos 7 días</option>
                <option value="Últimos 30 días">Últimos 30 días</option>
                <option value="Últimos 90 días">Últimos 90 días</option>
            </select>
            <ChevronDown size={16} />
        </div>
    );

    return (
        <LayoutAdmin
            titulo="Estadísticas"
            subtitulo="Analizá el rendimiento de tu complejo, reservas e ingresos."
            IconoTitulo={BarChart3}
            accionDerecha={selectorPeriodo}
        >
            {/* FILA 1: 4 TARJETAS KPI */}
            <section className="stats-kpis">
                <article className="stats-card stats-kpi">
                    <div className="stats-kpi__header">
                        <CalendarCheck size={18} />
                        <span>Reservas totales</span>
                    </div>
                    <strong>128</strong>
                    <small className="stats-delta">↑ +18% vs. período anterior</small>
                    <CalendarCheck size={74} className="stats-kpi__marca-agua" />
                </article>

                <article className="stats-card stats-kpi">
                    <div className="stats-kpi__header">
                        <Coins size={18} />
                        <span>Ingresos</span>
                    </div>
                    <strong>$ 1.920.000</strong>
                    <small className="stats-delta">↑ +22% vs. período anterior</small>
                    <Coins size={74} className="stats-kpi__marca-agua" />
                </article>

                <article className="stats-card stats-kpi">
                    <div className="stats-kpi__header">
                        <Users size={18} />
                        <span>Clientes únicos</span>
                    </div>
                    <strong>86</strong>
                    <small className="stats-delta">↑ +12% vs. período anterior</small>
                    <Users size={74} className="stats-kpi__marca-agua" />
                </article>

                <article className="stats-card stats-kpi">
                    <div className="stats-kpi__header">
                        <LayoutGrid size={18} />
                        <span>Ocupación promedio</span>
                    </div>
                    <strong>67 %</strong>
                    <small className="stats-delta">↑ 9 p.p. vs. período anterior</small>
                    <div className="stats-kpi__anillo-agua" />
                </article>
            </section>

            {/* FILA 2: EVOLUCIÓN + OCUPACIÓN + ENCARGADOS */}
            <section className="stats-grid-medio">
                {/* Gráfico de línea */}
                <article className="stats-card stats-evolucion">
                    <h3>Evolución de reservas</h3>

                    <div className="stats-linea-box">
                        <div className="stats-eje-y">
                            <span>50</span>
                            <span>40</span>
                            <span>30</span>
                            <span>20</span>
                            <span>10</span>
                            <span>0</span>
                        </div>

                        <div className="stats-svg-wrapper">
                            <svg viewBox="0 0 520 175" preserveAspectRatio="none">
                                <defs>
                                    <linearGradient id="areaLima" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#B9E769" stopOpacity="0.28" />
                                        <stop offset="100%" stopColor="#B9E769" stopOpacity="0.0" />
                                    </linearGradient>
                                </defs>

                                {/* Líneas horizontales */}
                                {[15, 45, 75, 105, 135, 165].map((y) => (
                                    <line
                                        key={y}
                                        x1="0"
                                        y1={y}
                                        x2="520"
                                        y2={y}
                                        stroke="rgba(185,231,105,0.12)"
                                        strokeWidth="1"
                                    />
                                ))}

                                {/* Área degradada */}
                                <path
                                    d="M 10 132 L 45 138 L 80 112 L 115 128 L 145 140 L 185 112 L 225 116 L 260 98 L 295 102 L 335 72 L 375 94 L 425 58 L 465 68 L 510 38 L 510 165 L 10 165 Z"
                                    fill="url(#areaLima)"
                                />

                                {/* Línea */}
                                <polyline
                                    fill="none"
                                    stroke="#B9E769"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    points="10,132 45,138 80,112 115,128 145,140 185,112 225,116 260,98 295,102 335,72 375,94 425,58 465,68 510,38"
                                />

                                {/* Puntos */}
                                {[
                                    [10, 132], [45, 138], [80, 112], [115, 128], [145, 140],
                                    [185, 112], [225, 116], [260, 98], [295, 102], [335, 72],
                                    [375, 94], [425, 58], [465, 68], [510, 38]
                                ].map(([cx, cy], idx) => (
                                    <circle
                                        key={idx}
                                        cx={cx}
                                        cy={cy}
                                        r="3.8"
                                        fill="#B9E769"
                                    />
                                ))}
                            </svg>

                            <div className="stats-eje-x">
                                <span>1 oct</span>
                                <span>5 oct</span>
                                <span>9 oct</span>
                                <span>13 oct</span>
                                <span>17 oct</span>
                                <span>21 oct</span>
                                <span>25 oct</span>
                                <span>29 oct</span>
                            </div>
                        </div>
                    </div>
                </article>

                {/* Donut Ocupación por cancha */}
                <article className="stats-card stats-donut-card">
                    <h3>Ocupación por cancha</h3>

                    <div className="stats-donut">
                        <div className="stats-donut__centro">
                            <strong>67%</strong>
                            <span>de ocupación<br />general</span>
                        </div>
                    </div>
                </article>

                {/* Tarjeta Encargados */}
                <article className="stats-card stats-encargados-mini">
                    <div className="stats-encargados-mini__top">
                        <div>
                            <Users size={18} />
                            <h3>Encargados</h3>
                        </div>
                        <Link to="/admin/empleados" className="stats-btn-gestionar">
                            Gestionar →
                        </Link>
                    </div>

                    <div className="stats-encargados-mini__numeros">
                        <div>
                            <strong><Users size={16} /> 4</strong>
                            <span>Registrados</span>
                        </div>
                        <div>
                            <strong><span className="dot-lima" /> 3</strong>
                            <span>Activos</span>
                        </div>
                        <div>
                            <strong><span className="dot-gris" /> 1</strong>
                            <span>Desactivado</span>
                        </div>
                    </div>
                </article>
            </section>

            {/* FILA 3: INGRESOS POR SEMANA + FRANJA HORARIA + INSIGHTS */}
            <section className="stats-grid-inferior">
                {/* Barras verticales */}
                <article className="stats-card">
                    <h3>Ingresos por semana</h3>

                    <div className="stats-barras-box">
                        <div className="stats-eje-y">
                            <span>$ 600.000</span>
                            <span>$ 500.000</span>
                            <span>$ 400.000</span>
                            <span>$ 300.000</span>
                            <span>$ 200.000</span>
                            <span>$ 100.000</span>
                            <span>$ 0</span>
                        </div>

                        <div className="stats-barras-area">
                            {INGRESOS_SEMANA.map((item) => (
                                <div key={item.semana} className="stats-barra-col">
                                    <div className="stats-barra-track">
                                        <div
                                            className="stats-barra-fill"
                                            style={{ height: `${item.porcentaje}%` }}
                                        />
                                    </div>
                                    <span>{item.semana}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </article>

                {/* Barras horizontales por franja */}
                <article className="stats-card">
                    <div className="stats-card-titulo-icono">
                        <Clock3 size={18} />
                        <h3>Reservas por franja horaria</h3>
                    </div>

                    <div className="stats-franjas">
                        {FRANJAS.map((f) => (
                            <div key={f.rango} className="stats-franja-fila">
                                <span className="stats-franja-hora">{f.rango}</span>
                                <div className="stats-franja-track">
                                    <div
                                        className="stats-franja-fill"
                                        style={{ width: `${(f.porcentaje / 55) * 100}%` }}
                                    />
                                </div>
                                <strong className="stats-franja-pct">{f.porcentaje}%</strong>
                            </div>
                        ))}
                    </div>
                </article>

                {/* Principales insights */}
                <article className="stats-card stats-insights">
                    <div className="stats-card-titulo-icono">
                        <TrendingUp size={18} />
                        <h3>Principales insights</h3>
                    </div>

                    <div className="stats-insight-item">
                        <div className="stats-insight-icono">
                            <CalendarCheck size={17} />
                        </div>
                        <div>
                            <strong>Mayor demanda</strong>
                            <span>Entre las 16:00 y 20:00 (42% de las reservas)</span>
                        </div>
                    </div>

                    <div className="stats-insight-item">
                        <div className="stats-insight-icono">
                            <TrendingUp size={17} />
                        </div>
                        <div>
                            <strong>Crecimiento</strong>
                            <span>+18% en reservas respecto al período anterior</span>
                        </div>
                    </div>

                    <div className="stats-insight-item">
                        <div className="stats-insight-icono">
                            <Star size={17} />
                        </div>
                        <div>
                            <strong>Cancha más utilizada</strong>
                            <span>Cancha 1 (72% de ocupación)</span>
                        </div>
                    </div>
                </article>
            </section>
        </LayoutAdmin>
    );
}

export default Estadisticas;