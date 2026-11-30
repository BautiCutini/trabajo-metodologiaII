
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    MapPin,
    Star,
    Goal,
    CalendarDays,
    Clock,
    Tag,
    CheckCircle,
} from 'lucide-react';

import LayoutJugador from '../../components/jugador/LayoutJugador';
import './ConfirmacionReserva.css';
import canchaMDQ from '../../assets/complejos/canchita-mdq/canchareservada.jpg';
import {
    consultarDisponibilidad,
    crearReserva,
} from '../../services/reserva.service';

function ConfirmacionReserva() {
    const navigate = useNavigate();
    const location = useLocation();

    const datos = location.state || {};

    const complejo = datos.complejo || {};
    const cancha = datos.cancha || {};
    const busqueda = datos.busqueda || {};

    const [horarioSeleccionado, setHorarioSeleccionado] = useState(null);

    const [fechaSeleccionada, setFechaSeleccionada] = useState(busqueda.fecha || '');
    const fecha = fechaSeleccionada;
    const tipo = cancha.tipo || busqueda.tipo || '';
    const precio = cancha.precio || 0;
    const [horariosDisponibles, setHorariosDisponibles] = useState([]);
    const [cargandoHorarios, setCargandoHorarios] = useState(false);
    const [errorHorarios, setErrorHorarios] = useState('');
    const [creandoReserva, setCreandoReserva] = useState(false);
    const [errorReserva, setErrorReserva] = useState('');

    useEffect(() => {
        if (!cancha.id || !fechaSeleccionada) {
            setHorariosDisponibles([]);
            setHorarioSeleccionado(null);
            return;
        }

        let cancelado = false;

        const cargarDisponibilidad = async () => {
            setCargandoHorarios(true);
            setErrorHorarios('');
            setHorarioSeleccionado(null);

            try {
                const respuesta = await consultarDisponibilidad(
                    cancha.id,
                    fechaSeleccionada
                );

                if (!cancelado) {
                    setHorariosDisponibles(
                        respuesta.horarios_disponibles || []
                    );
                }
            } catch (error) {
                if (!cancelado) {
                    setHorariosDisponibles([]);
                    setErrorHorarios(
                        error.message || 'No se pudo consultar la disponibilidad.'
                    );
                }
            } finally {
                if (!cancelado) {
                    setCargandoHorarios(false);
                }
            }
        };

        cargarDisponibilidad();

        return () => {
            cancelado = true;
        };
    }, [cancha.id, fechaSeleccionada]);


    const volver = () => {
        navigate(-1);
    };

    const confirmarReserva = async () => {
        setCreandoReserva(true);
        setErrorReserva('');

        try {
            const respuesta = await crearReserva({
                cancha_id: cancha.id,
                horario_id: horarioSeleccionado,
                fecha_turno: fechaSeleccionada,
            });
    
            navigate('/pago', {
                state: {
                    complejo,
                    cancha,
                    fecha: fechaSeleccionada,
                    horario: horariosDisponibles.find(
                        (h) => h.id === horarioSeleccionado
                    ),
                    precio,
                    reserva: respuesta,
                },
            });
        } catch (error) {
            setErrorReserva(
                error.message || 'No se pudo crear la reserva.'
            );
        } finally {
            setCreandoReserva(false);
        }
    };

    return (
        <LayoutJugador>
            <section className="confirmacion">

                {/* Volver */}
                <button
                    type="button"
                    className="confirmacion__volver"
                    onClick={volver}
                >
                    <ArrowLeft />
                    Volver
                </button>

                {/* Encabezado */}
                <header className="confirmacion__encabezado">
                    <h1>
                        <span className="confirmacion__decoracion">///</span>
                        Confirmar reserva
                    </h1>
                </header>

                {/* Información del complejo */}
                <article className="confirmacion__complejo">
                    <div className="confirmacion__complejo-imagen">
                        <img
                            src={canchaMDQ}
                            alt="Cancha de La Canchita MDQ"
                        />
                    </div>

                    <div className="confirmacion__complejo-info">
                        <h2>{complejo.nombre}</h2>

                        <p>
                            <MapPin />
                            {complejo.ciudad}
                        </p>

                        <div className="confirmacion__rating">
                            <Star />
                            <strong>{complejo.rating}</strong>
                            <span>
                                ({complejo.resenas} reseñas)
                            </span>
                        </div>
                    </div>
                </article>
                {/* Detalles de la reserva */}
                <article className="confirmacion__detalles">
                    <h2>Detalles de la reserva</h2>

                    <div className="confirmacion__dato">
                        <Goal />
                        <span>Cancha:</span>
                        <strong>{cancha.nombre}</strong>
                    </div>
                    

                    <div className="confirmacion__dato">
                        <Goal />
                        <span>Tipo:</span>
                        <strong>{tipo}</strong>
                    </div>

                    <div className="confirmacion__dato confirmacion__dato--fecha">
                        <CalendarDays />
                        <span>Fecha:</span>

                        {busqueda.fecha ? (
                            <strong>{fecha}</strong>
                        ) : (
                            <input
                                type="date"
                                value={fechaSeleccionada}
                                min={new Date().toISOString().split('T')[0]}
                                onChange={(e) => setFechaSeleccionada(e.target.value)}
                            />
                        )}
                    </div>
                    
                    {/* Horario */}
                    <div className="confirmacion__horarios">
                        <h3>Seleccioná el horario</h3>

                        {cargandoHorarios ? (
                            <p>Consultando horarios disponibles...</p>
                        ) : errorHorarios ? (
                            <p>{errorHorarios}</p>
                        ) : horariosDisponibles.length === 0 ? (
                            <p>No hay horarios disponibles para esta fecha.</p>
                        ) : (
                            <>
                                <p>Elegí uno de los horarios disponibles.</p>

                                <div className="confirmacion__horarios-lista">
                                    {horariosDisponibles.map((horario) => {
                                        const hora = `${horario.hora_inicio.slice(0, 5)} - ${horario.hora_fin.slice(0, 5)}`;

                                        return (
                                            <button
                                                key={horario.id || horario.hora_inicio}
                                                type="button"
                                                className={`confirmacion__horario ${
                                                    horarioSeleccionado === horario.id
                                                        ? 'confirmacion__horario--activo'
                                                        : ''
                                                }`}
                                                onClick={() => setHorarioSeleccionado(horario.id)}
                                            >
                                                <Clock />
                                                <strong>{hora}</strong>

                                                {horarioSeleccionado === horario.id && (
                                                    <CheckCircle />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>
                    {/* Precio */}
                    <div className="confirmacion__precio">
                        <div>
                            <Tag />
                            <span>Precio del turno</span>
                        </div>
                    
                        <strong>
                            ${precio.toLocaleString('es-AR')}
                        </strong>
                    </div>
                </article>
                
                {/* Error al crear la reserva */}
                {errorReserva && (
                    <p className="confirmacion__error">
                        {errorReserva}
                    </p>
                )}

                {/* Confirmar */}
                <button
                    type="button"
                    className="confirmacion__confirmar"
                    disabled={
                        !fechaSeleccionada ||
                        !horarioSeleccionado ||
                        cargandoHorarios ||
                        creandoReserva
                    }
                    onClick={confirmarReserva}
                >
                    <CalendarDays />
                    {creandoReserva ? 'Creando reserva...' : 'Confirmar reserva'}
                </button>

            </section>
        </LayoutJugador>
    );
}

export default ConfirmacionReserva;
