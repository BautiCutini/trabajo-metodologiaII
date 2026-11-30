import { useCallback, useEffect, useState } from 'react';
import {
    CalendarCheck,
    Check,
    X,
    Clock,
    UserRound,
    RefreshCw
} from 'lucide-react';
import LayoutAdmin from '../../components/admin/LayoutAdmin';
import {
    listarReservas,
    confirmarReserva,
    cancelarReserva
} from '../../services/reserva.service';
import './GestionReservas.css';

function formatearFecha(fecha) {
    if (!fecha) return '-';
    return String(fecha).slice(0, 10);
}

function formatearHora(hora) {
    if (!hora) return '';
    return String(hora).slice(0, 5);
}

function GestionReservas() {
    const [reservas, setReservas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [procesandoId, setProcesandoId] = useState(null);
    const [error, setError] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('');
    const [filtroFecha, setFiltroFecha] = useState('');

    const cargarReservas = useCallback(async () => {
        setCargando(true);
        setError('');
        try {
            const respuesta = await listarReservas({
                estado: filtroEstado || undefined,
                fecha: filtroFecha || undefined,
                limit: 100
            });
            const lista = Array.isArray(respuesta) ? respuesta : (respuesta.data ?? []);
            setReservas(lista);
        } catch (err) {
            setError(err.message || 'No se pudieron cargar las reservas.');
        } finally {
            setCargando(false);
        }
    }, [filtroEstado, filtroFecha]);

    useEffect(() => {
        cargarReservas();
    }, [cargarReservas]);

    async function manejarConfirmar(id) {
        setProcesandoId(id);
        setError('');
        try {
            await confirmarReserva(id);
            setReservas((prev) =>
                prev.map((r) => (r.id === id ? { ...r, estado: 'CONFIRMADA' } : r))
            );
        } catch (err) {
            setError(err.message || 'No se pudo confirmar la reserva.');
        } finally {
            setProcesandoId(null);
        }
    }

    async function manejarCancelar(id) {
        if (!window.confirm('¿Querés cancelar esta reserva?')) return;
        setProcesandoId(id);
        setError('');
        try {
            await cancelarReserva(id);
            setReservas((prev) =>
                prev.map((r) => (r.id === id ? { ...r, estado: 'CANCELADA' } : r))
            );
        } catch (err) {
            setError(err.message || 'No se pudo cancelar la reserva.');
        } finally {
            setProcesandoId(null);
        }
    }

    return (
        <LayoutAdmin
            titulo="Reservas"
            subtitulo="Controlá los turnos reservados en tus canchas, confirmá o cancelá solicitudes."
            IconoTitulo={CalendarCheck}
        >
            {/* BARRA DE FILTROS */}
            <section className="reservas-filtros">
                <div className="reservas-filtros__grupo">
                    <label>
                        <span>Estado</span>
                        <select
                            value={filtroEstado}
                            onChange={(e) => setFiltroEstado(e.target.value)}
                        >
                            <option value="">Todos los estados</option>
                            <option value="PENDIENTE">Pendientes</option>
                            <option value="CONFIRMADA">Confirmadas</option>
                            <option value="CANCELADA">Canceladas</option>
                        </select>
                    </label>

                    <label>
                        <span>Fecha</span>
                        <input
                            type="date"
                            value={filtroFecha}
                            onChange={(e) => setFiltroFecha(e.target.value)}
                        />
                    </label>

                    {(filtroEstado || filtroFecha) && (
                        <button
                            type="button"
                            className="reservas-btn-limpiar"
                            onClick={() => {
                                setFiltroEstado('');
                                setFiltroFecha('');
                            }}
                        >
                            Limpiar filtros
                        </button>
                    )}
                </div>

                <button
                    type="button"
                    className="reservas-btn-refresh"
                    onClick={cargarReservas}
                    disabled={cargando}
                >
                    <RefreshCw size={16} />
                    <span>Actualizar</span>
                </button>
            </section>

            {error && (
                <div className="reservas-alerta" role="alert">
                    {error}
                </div>
            )}

            {/* TABLA DE RESERVAS */}
            <section className="reservas-panel">
                <div className="reservas-tabla-wrapper">
                    <table className="reservas-tabla">
                        <thead>
                            <tr>
                                <th>Cancha</th>
                                <th>Fecha y horario</th>
                                <th>Cliente</th>
                                <th>Estado</th>
                                <th className="col-acciones">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cargando ? (
                                <tr>
                                    <td colSpan="5" className="reservas-tabla__estado">
                                        Cargando reservas...
                                    </td>
                                </tr>
                            ) : reservas.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="reservas-tabla__estado">
                                        No hay reservas para los filtros seleccionados.
                                    </td>
                                </tr>
                            ) : (
                                reservas.map((reserva) => {
                                    const estado = (reserva.estado ?? 'PENDIENTE').toUpperCase();
                                    const nombreCancha =
                                        reserva.cancha?.nombre ||
                                        reserva.Cancha?.nombre ||
                                        `Cancha #${reserva.cancha_id}`;
                                    const nombreCliente =
                                        reserva.nombre_contacto ||
                                        (reserva.usuario
                                            ? `${reserva.usuario.nombre} ${reserva.usuario.apellido}`
                                            : reserva.Usuario
                                            ? `${reserva.Usuario.nombre} ${reserva.Usuario.apellido}`
                                            : 'Cliente');

                                    return (
                                        <tr key={reserva.id}>
                                            <td>
                                                <strong className="reserva-cancha">{nombreCancha}</strong>
                                            </td>
                                            <td>
                                                <div className="reserva-fecha-hora">
                                                    <span>{formatearFecha(reserva.fecha_turno)}</span>
                                                    <small>
                                                        <Clock size={13} />
                                                        {formatearHora(reserva.hora_inicio)} -{' '}
                                                        {formatearHora(reserva.hora_fin)}
                                                    </small>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="reserva-cliente">
                                                    <UserRound size={15} />
                                                    <span>{nombreCliente}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span
                                                    className={`reserva-badge reserva-badge--${estado.toLowerCase()}`}
                                                >
                                                    {estado}
                                                </span>
                                            </td>
                                            <td className="col-acciones">
                                                <div className="reserva-acciones">
                                                    {estado === 'PENDIENTE' && (
                                                        <button
                                                            type="button"
                                                            className="btn-reserva btn-reserva--confirmar"
                                                            disabled={procesandoId === reserva.id}
                                                            onClick={() => manejarConfirmar(reserva.id)}
                                                            title="Confirmar reserva"
                                                        >
                                                            <Check size={16} />
                                                            <span>Confirmar</span>
                                                        </button>
                                                    )}

                                                    {estado !== 'CANCELADA' && (
                                                        <button
                                                            type="button"
                                                            className="btn-reserva btn-reserva--cancelar"
                                                            disabled={procesandoId === reserva.id}
                                                            onClick={() => manejarCancelar(reserva.id)}
                                                            title="Cancelar reserva"
                                                        >
                                                            <X size={16} />
                                                            <span>Cancelar</span>
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </LayoutAdmin>
    );
}

export default GestionReservas;