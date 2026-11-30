
import { useState } from 'react';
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

function ConfirmacionReserva() {
    const navigate = useNavigate();
    const location = useLocation();

    const datos = location.state || {};

    const complejo = datos.complejo || {};
    const cancha = datos.cancha || {};
    const busqueda = datos.busqueda || {};

const horarios = busqueda.horarios?.length
    ? busqueda.horarios
    : [
        '08:00hs',
        '09:00hs',
        '10:00hs',
        '11:00hs',
        '12:00hs',
        '13:00hs',
        '14:00hs',
        '15:00hs',
        '16:00hs',
        '17:00hs',
        '18:00hs',
        '19:00hs',
        '20:00hs',
        '21:00hs',
        '22:00hs',
        '23:00hs',
    ];

    const [horarioSeleccionado, setHorarioSeleccionado] = useState(
        horarios.length === 1 ? horarios[0] : null
    );

    const [fechaSeleccionada, setFechaSeleccionada] = useState(busqueda.fecha || '');
    const fecha = fechaSeleccionada;
    const tipo = cancha.tipo || busqueda.tipo || '';
    const precio = cancha.precio || 0;

    const volver = () => {
        navigate(-1);
    };

    const confirmarReserva = () => {
    navigate('/pago', {
        state: {
            complejo,
            cancha,
            fecha,
            horario: horarioSeleccionado,
            precio,
        },
    });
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
                        {horarios.length > 1 ? (
                            <>
                                <h3>Seleccioná el horario</h3>
                        
                                <p>
                                    Elegí uno de los horarios que
                                    seleccionaste en la búsqueda.
                                </p>
                        
                                <div className="confirmacion__horarios-lista">
                                    {horarios.map((horario) => (
                                        <button
                                            key={horario}
                                            type="button"
                                            className={`confirmacion__horario ${
                                                horarioSeleccionado === horario
                                                    ? 'confirmacion__horario--activo'
                                                    : ''
                                            }`}
                                            onClick={() => setHorarioSeleccionado(horario)}
                                        >
                                            <Clock />
                                            <strong>{horario}</strong>
                                        
                                            {horarioSeleccionado === horario && (
                                                <CheckCircle />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <>
                                <h3>Horario seleccionado</h3>
                        
                                <div className="confirmacion__horario confirmacion__horario--activo">
                                    <Clock />
                                    <strong>
                                        {horarioSeleccionado || 'Sin horario'}
                                    </strong>
                                    <CheckCircle />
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
                {/* Confirmar */}
                <button
                    type="button"
                    className="confirmacion__confirmar"
                    disabled={!fechaSeleccionada || !horarioSeleccionado}
                    onClick={confirmarReserva}
                >
                    <CalendarDays />
                    Confirmar reserva
                </button>

            </section>
        </LayoutJugador>
    );
}

export default ConfirmacionReserva;
