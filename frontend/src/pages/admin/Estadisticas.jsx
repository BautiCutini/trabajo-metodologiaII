import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { useAuth } from '../../context/AuthContext';
import LayoutAdmin from '../../components/admin/LayoutAdmin';
import { listarReservas } from '../../services/reserva.service';
import { listarCanchasDelComplejo } from '../../services/cancha.service';
import { listarEmpleados } from '../../services/empleadoservice';
import './Estadisticas.css';

function formatearMoneda(monto) {
    return `$ ${Math.round(monto).toLocaleString('es-AR')}`;
}

function obtenerFechaReserva(r) {
    return r.fecha_turno || r.fecha || r.createdAt || null;
}

function obtenerMontoReserva(r) {
    const bruto =
        r.precio_total ??
        r.monto ??
        r.pago?.monto ??
        r.Pago?.monto ??
        r.horario?.precio ??
        r.Horario?.precio ??
        r.cancha?.precio_hora ??
        r.Cancha?.precio_hora ??
        0;
    const num = Number(bruto);
    return Number.isFinite(num) ? num : 0;
}

function Estadisticas() {
    const { usuario } = useAuth();
    const [dias, setDias] = useState(30);
    const [reservas, setReservas] = useState([]);
    const [canchas, setCanchas] = useState([]);
    const [empleados, setEmpleados] = useState([]);
    const [cargando, setCargando] = useState(true);

    const cargarTodo = useCallback(async () => {
        setCargando(true);
        try {
            const [resReservas, resCanchas, resEmpleados] = await Promise.all([
                listarReservas({ limit: 500 }),
                usuario?.complejo_id ? listarCanchasDelComplejo(usuario.complejo_id) : Promise.resolve([]),
                listarEmpleados({ limit: 100 })
            ]);

            setReservas(Array.isArray(resReservas) ? resReservas : (resReservas?.data ?? []));
            setCanchas(Array.isArray(resCanchas) ? resCanchas : []);
            setEmpleados(Array.isArray(resEmpleados) ? resEmpleados : (resEmpleados?.data ?? []));
        } catch (err) {
            console.error('Error cargando estadísticas:', err);
        } finally {
            setCargando(false);
        }
    }, [usuario?.complejo_id]);

    useEffect(() => {
        cargarTodo();
    }, [cargarTodo]);

    const metricas = useMemo(() => {
        const hoy = new Date();
        const limite = new Date();
        limite.setDate(hoy.getDate() - dias);

        const activas = reservas.filter((r) => {
            const estado = (r.estado ?? '').toUpperCase();
            if (estado === 'CANCELADA') return false;
            const fechaStr = obtenerFechaReserva(r);
            if (!fechaStr) return true;
            // Incluimos reservas dentro de los últimos N días (y futuras cercanas si hay seeders futuros)
            return new Date(fechaStr) >= limite;
        });

        const totalReservas = activas.length;
        const ingresosTotales = activas.reduce((acc, r) => acc + obtenerMontoReserva(r), 0);

        const clientesUnicos = new Set(
            activas.map((r) => r.usuario_id || r.email_contacto || r.nombre_contacto || r.id)
        ).size;

        const capacidadTotal = Math.max(1, (canchas.length || 1) * dias * 12);
        const ocupacionPct = Math.min(100, Math.round((totalReservas / capacidadTotal) * 100));

        // Franjas horarias
        const conteoFranjas = {
            '08:00 - 12:00': 0,
            '12:00 - 16:00': 0,
            '16:00 - 20:00': 0,
            '20:00 - 00:00': 0
        };

        activas.forEach((r) => {
            const hora = parseInt(String(r.hora_inicio ?? '18').slice(0, 2), 10);
            if (hora >= 8 && hora < 12) conteoFranjas['08:00 - 12:00'] += 1;
            else if (hora >= 12 && hora < 16) conteoFranjas['12:00 - 16:00'] += 1;
            else if (hora >= 16 && hora < 20) conteoFranjas['16:00 - 20:00'] += 1;
            else conteoFranjas['20:00 - 00:00'] += 1;
        });

        const franjas = Object.entries(conteoFranjas).map(([rango, cant]) => ({
            rango,
            cantidad: cant,
            porcentaje: totalReservas > 0 ? Math.round((cant / totalReservas) * 100) : 0
        }));

        const franjaPico = [...franjas].sort((a, b) => b.porcentaje - a.porcentaje)[0];

        // Cancha más utilizada
        const conteoCancha = {};
        activas.forEach((r) => {
            const nombre = r.cancha?.nombre || r.Cancha?.nombre || `Cancha ${r.cancha_id}`;
            conteoCancha[nombre] = (conteoCancha[nombre] || 0) + 1;
        });
        const topCanchaEntry = Object.entries(conteoCancha).sort((a, b) => b[1] - a[1])[0];
        const topCancha = topCanchaEntry
            ? `${topCanchaEntry[0]} (${topCanchaEntry[1]} reservas)`
            : 'Sin datos aún';

        // Agrupar en 4 semanas (cantidad de reservas e ingresos)
        const semanasIngresos = [0, 0, 0, 0];
        const semanasCantidad = [0, 0, 0, 0];
        activas.forEach((r) => {
            const fechaStr = obtenerFechaReserva(r);
            if (!fechaStr) return;
            const diffDias = Math.max(0, Math.floor((hoy - new Date(fechaStr)) / (1000 * 60 * 60 * 24)));
            const idx = Math.min(3, Math.max(0, 3 - Math.floor(diffDias / 7)));
            semanasIngresos[idx] += obtenerMontoReserva(r);
            semanasCantidad[idx] += 1;
        });

        const maxSem = Math.max(1, ...semanasIngresos);
        const ingresosSemana = semanasIngresos.map((valor, i) => ({
            semana: `Sem ${i + 1}`,
            valor,
            porcentaje: Math.round((valor / maxSem) * 90)
        }));

        // Puntos SVG dinámicos para evolución
        const maxCant = Math.max(1, ...semanasCantidad);
        const coordsX = [40, 190, 340, 490];
        const puntosSvg = semanasCantidad.map((cant, i) => {
            const y = 155 - Math.round((cant / maxCant) * 120);
            return [coordsX[i], y];
        });
        const polylinePoints = puntosSvg.map(([x, y]) => `${x},${y}`).join(' ');
        const areaPath = `M ${puntosSvg[0][0]} ${puntosSvg[0][1]} ${puntosSvg
            .slice(1)
            .map(([x, y]) => `L ${x} ${y}`)
            .join(' ')} L ${puntosSvg[3][0]} 165 L ${puntosSvg[0][0]} 165 Z`;

        const empActivos = empleados.filter((e) => (e.estado ?? 'ACTIVO') === 'ACTIVO').length;

        return {
            totalReservas,
            ingresosTotales,
            clientesUnicos,
            ocupacionPct,
            franjas,
            franjaPico,
            topCancha,
            ingresosSemana,
            puntosSvg,
            polylinePoints,
            areaPath,
            empTotal: empleados.length,
            empActivos,
            empInactivos: empleados.length - empActivos
        };
    }, [reservas, canchas, empleados, dias]);

    const selectorPeriodo = (
        <div className="estadisticas-periodo">
            <CalendarCheck size={17} />
            <select
                value={dias}
                onChange={(e) => setDias(Number(e.target.value))}
                aria-label="Seleccionar período"
            >
                <option value={7}>Últimos 7 días</option>
                <option value={30}>Últimos 30 días</option>
                <option value={90}>Últimos 90 días</option>
            </select>
            <ChevronDown size={16} />
        </div>
    );

    return (
        <LayoutAdmin
            titulo="Estadísticas"
            subtitulo={cargando ? 'Calculando métricas del complejo...' : 'Analizá el rendimiento de tu complejo, reservas e ingresos.'}
            IconoTitulo={BarChart3}
            accionDerecha={selectorPeriodo}
        >
            <section className="stats-kpis">
                <article className="stats-card stats-kpi">
                    <div className="stats-kpi__header">
                        <CalendarCheck size={18} />
                        <span>Reservas totales</span>
                    </div>
                    <strong>{metricas.totalReservas}</strong>
                    <small className="stats-delta">Últimos {dias} días</small>
                    <CalendarCheck size={74} className="stats-kpi__marca-agua" />
                </article>

                <article className="stats-card stats-kpi">
                    <div className="stats-kpi__header">
                        <Coins size={18} />
                        <span>Ingresos</span>
                    </div>
                    <strong>{formatearMoneda(metricas.ingresosTotales)}</strong>
                    <small className="stats-delta">Reservas activas y confirmadas</small>
                    <Coins size={74} className="stats-kpi__marca-agua" />
                </article>

                <article className="stats-card stats-kpi">
                    <div className="stats-kpi__header">
                        <Users size={18} />
                        <span>Clientes únicos</span>
                    </div>
                    <strong>{metricas.clientesUnicos}</strong>
                    <small className="stats-delta">Jugadores distintos</small>
                    <Users size={74} className="stats-kpi__marca-agua" />
                </article>

                <article className="stats-card stats-kpi">
                    <div className="stats-kpi__header">
                        <LayoutGrid size={18} />
                        <span>Ocupación promedio</span>
                    </div>
                    <strong>{metricas.ocupacionPct} %</strong>
                    <small className="stats-delta">Sobre {canchas.length} canchas activas</small>
                    <div className="stats-kpi__anillo-agua" />
                </article>
            </section>

            <section className="stats-grid-medio">
                <article className="stats-card stats-evolucion">
                    <h3>Evolución de reservas</h3>

                    <div className="stats-linea-box">
                        <div className="stats-svg-wrapper">
                            <svg viewBox="0 0 520 175" preserveAspectRatio="none">
                                <defs>
                                    <linearGradient id="areaLima" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#B9E769" stopOpacity="0.28" />
                                        <stop offset="100%" stopColor="#B9E769" stopOpacity="0.0" />
                                    </linearGradient>
                                </defs>

                                {[15, 55, 95, 135, 165].map((y) => (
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

                                <path d={metricas.areaPath} fill="url(#areaLima)" />

                                <polyline
                                    fill="none"
                                    stroke="#B9E769"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    points={metricas.polylinePoints}
                                />

                                {metricas.puntosSvg.map(([cx, cy], idx) => (
                                    <circle key={idx} cx={cx} cy={cy} r="4.5" fill="#B9E769" />
                                ))}
                            </svg>

                            <div className="stats-eje-x">
                                <span>Sem 1</span>
                                <span>Sem 2</span>
                                <span>Sem 3</span>
                                <span>Sem 4</span>
                            </div>
                        </div>
                    </div>
                </article>

                <article className="stats-card stats-donut-card">
                    <h3>Ocupación por cancha</h3>

                    <div
                        className="stats-donut"
                        style={{
                            background: `conic-gradient(#B9E769 0% ${metricas.ocupacionPct}%, rgba(185, 231, 105, 0.16) ${metricas.ocupacionPct}% 100%)`
                        }}
                    >
                        <div className="stats-donut__centro">
                            <strong>{metricas.ocupacionPct}%</strong>
                            <span>de ocupación<br />general</span>
                        </div>
                    </div>
                </article>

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
                            <strong><Users size={16} /> {metricas.empTotal}</strong>
                            <span>Registrados</span>
                        </div>
                        <div>
                            <strong><span className="dot-lima" /> {metricas.empActivos}</strong>
                            <span>Activos</span>
                        </div>
                        <div>
                            <strong><span className="dot-gris" /> {metricas.empInactivos}</strong>
                            <span>Desactivado</span>
                        </div>
                    </div>
                </article>
            </section>

            <section className="stats-grid-inferior">
                <article className="stats-card">
                    <h3>Ingresos por semana</h3>

                    <div className="stats-barras-box">
                        <div className="stats-barras-area">
                            {metricas.ingresosSemana.map((item) => (
                                <div key={item.semana} className="stats-barra-col">
                                    <div className="stats-barra-track" title={formatearMoneda(item.valor)}>
                                        <div
                                            className="stats-barra-fill"
                                            style={{ height: `${Math.max(8, item.porcentaje)}%` }}
                                        />
                                    </div>
                                    <span>{item.semana}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </article>

                <article className="stats-card">
                    <div className="stats-card-titulo-icono">
                        <Clock3 size={18} />
                        <h3>Reservas por franja horaria</h3>
                    </div>

                    <div className="stats-franjas">
                        {metricas.franjas.map((f) => (
                            <div key={f.rango} className="stats-franja-fila">
                                <span className="stats-franja-hora">{f.rango}</span>
                                <div className="stats-franja-track">
                                    <div
                                        className="stats-franja-fill"
                                        style={{ width: `${Math.max(4, f.porcentaje)}%` }}
                                    />
                                </div>
                                <strong className="stats-franja-pct">{f.porcentaje}%</strong>
                            </div>
                        ))}
                    </div>
                </article>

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
                            <span>
                                {metricas.franjaPico && metricas.totalReservas > 0
                                    ? `Entre las ${metricas.franjaPico.rango} (${metricas.franjaPico.porcentaje}% de las reservas)`
                                    : 'Sin reservas registradas'}
                            </span>
                        </div>
                    </div>

                    <div className="stats-insight-item">
                        <div className="stats-insight-icono">
                            <TrendingUp size={17} />
                        </div>
                        <div>
                            <strong>Volumen del período</strong>
                            <span>{metricas.totalReservas} turnos registrados en los últimos {dias} días</span>
                        </div>
                    </div>

                    <div className="stats-insight-item">
                        <div className="stats-insight-icono">
                            <Star size={17} />
                        </div>
                        <div>
                            <strong>Cancha más utilizada</strong>
                            <span>{metricas.topCancha}</span>
                        </div>
                    </div>
                </article>
            </section>
        </LayoutAdmin>
    );
}

export default Estadisticas;