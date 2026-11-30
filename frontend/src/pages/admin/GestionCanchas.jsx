import { useCallback, useEffect, useState } from 'react';
import {
    LayoutGrid,
    RefreshCw,
    Users,
    Sparkles,
    CheckCircle2,
    XCircle,
    CalendarClock
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LayoutAdmin from '../../components/admin/LayoutAdmin';
import { listarCanchasDelComplejo } from '../../services/cancha.service';
import './GestionCanchas.css';

function GestionCanchas() {
    const { usuario } = useAuth();
    const [canchas, setCanchas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const cargarCanchas = useCallback(async () => {
        if (!usuario?.complejo_id) {
            setCargando(false);
            return;
        }
        setCargando(true);
        setError('');
        try {
            const lista = await listarCanchasDelComplejo(usuario.complejo_id);
            setCanchas(Array.isArray(lista) ? lista : []);
        } catch (err) {
            setError(err.message || 'No se pudieron cargar las canchas del complejo.');
        } finally {
            setCargando(false);
        }
    }, [usuario?.complejo_id]);

    useEffect(() => {
        cargarCanchas();
    }, [cargarCanchas]);

    const botonActualizar = (
        <button
            type="button"
            className="canchas-btn-refresh"
            onClick={cargarCanchas}
            disabled={cargando}
        >
            <RefreshCw size={16} className={cargando ? 'girando' : ''} />
            <span>Actualizar</span>
        </button>
    );

    return (
        <LayoutAdmin
            titulo="Canchas"
            subtitulo="Visualizá las canchas activas de tu complejo y sus características."
            IconoTitulo={LayoutGrid}
            accionDerecha={botonActualizar}
        >
            {error && (
                <div className="canchas-alerta" role="alert">
                    {error}
                </div>
            )}

            {cargando ? (
                <div className="canchas-vacio">Cargando canchas del complejo...</div>
            ) : canchas.length === 0 ? (
                <div className="canchas-vacio">
                    <LayoutGrid size={36} />
                    <strong>No hay canchas registradas</strong>
                    <span>Cuando el complejo tenga canchas cargadas van a aparecer acá.</span>
                </div>
            ) : (
                <section className="canchas-grid">
                    {canchas.map((cancha) => {
                        const activa = (cancha.estado ?? 'ACTIVA') !== 'INACTIVA';
                        return (
                            <article key={cancha.id} className="cancha-admin-card">
                                <div className="cancha-admin-card__top">
                                    <div className="cancha-admin-card__icono">
                                        <LayoutGrid size={22} />
                                    </div>
                                    <span
                                        className={`cancha-badge ${
                                            activa ? 'cancha-badge--activa' : 'cancha-badge--inactiva'
                                        }`}
                                    >
                                        {activa ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                                        {activa ? 'Activa' : 'Inactiva'}
                                    </span>
                                </div>

                                <h3>{cancha.nombre}</h3>

                                <div className="cancha-admin-card__specs">
                                    {cancha.deporte && (
                                        <span>
                                            <Sparkles size={14} /> {cancha.deporte}
                                        </span>
                                    )}
                                    {cancha.superficie && (
                                        <span>Superficie: {cancha.superficie}</span>
                                    )}
                                    {cancha.capacidad && (
                                        <span>
                                            <Users size={14} /> {cancha.capacidad} jugadores
                                        </span>
                                    )}
                                </div>

                                {cancha.descripcion && (
                                    <p className="cancha-admin-card__desc">{cancha.descripcion}</p>
                                )}

                                <div className="cancha-admin-card__footer">
                                    <Link to="/admin/horarios" className="cancha-admin-card__link">
                                        <CalendarClock size={16} />
                                        <span>Ver horarios y precios</span>
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </section>
            )}
        </LayoutAdmin>
    );
}

export default GestionCanchas;