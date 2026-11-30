import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    ArrowLeft,
    ArrowRight,
    Heart,
    MapPin,
    Star,
    Phone,
    Copy,
    Goal,
    Tag,
    Clock,
    CalendarDays,
    Check,
    Wrench,
    X,
} from 'lucide-react';

import LayoutJugador from '../../components/jugador/LayoutJugador';
import { listarCanchasDelComplejo } from '../../services/cancha.service';
import './complejo.css';

import buffet from '../../assets/complejos/canchita-mdq/buffet-lacanchita.jpg';
import frente from '../../assets/complejos/canchita-mdq/complejo-frente1.jpg';
import estacionamiento from '../../assets/complejos/canchita-mdq/estacionamiento-lacanchita.jpg';
import cancha1 from '../../assets/complejos/canchita-mdq/cancha1.jpg';
import cancha2 from '../../assets/complejos/canchita-mdq/cancha2.jpg';
import cancha3 from '../../assets/complejos/canchita-mdq/cancha3.jpg';
import cancha4 from '../../assets/complejos/canchita-mdq/cancha4.jpg';

const imagenes = [
    frente,
    buffet,
    estacionamiento,
];

const imagenesCanchas = [
    cancha1,
    cancha2,
    cancha3,
    cancha4,
];

function Complejo() {
    const navigate = useNavigate();
    const location = useLocation();

    const busqueda = location.state?.busqueda || {};
    const complejoRecibido = location.state?.complejo || {};

    const complejoId =
        complejoRecibido.id ||
        location.state?.complejoId;

    const complejo = {
        ...complejoRecibido,
        nombre: complejoRecibido.nombre || 'La Canchita MDQ',
        ciudad: complejoRecibido.ciudad || 'Mar del Plata',
        telefono: complejoRecibido.telefono || '+54 223 456-7890',
        rating: complejoRecibido.rating || 4.8,
        resenas: complejoRecibido.resenas || 127,
        descripcion:
            complejoRecibido.descripcion ||
            'Complejo de fútbol con canchas de césped sintético, iluminación profesional y un ambiente ideal para jugar con amigos.',
        imagenes,
        horarios: 'Todos los días · 08:00 a 00:00',
    };

    const [canchas, setCanchas] = useState([]);
    const [cargandoCanchas, setCargandoCanchas] = useState(true);
    const [errorCanchas, setErrorCanchas] = useState('');

    const [imagenSeleccionada, setImagenSeleccionada] = useState(0);
    const [favorito, setFavorito] = useState(false);
    const [canchaSeleccionada, setCanchaSeleccionada] = useState(null);

    useEffect(() => {
        async function cargarCanchas() {
            if (!complejoId) {
                setErrorCanchas(
                    'No se recibió el ID del complejo para consultar sus canchas.'
                );
                setCargandoCanchas(false);
                return;
            }

            try {
                setCargandoCanchas(true);
                setErrorCanchas('');

                const resultado = await listarCanchasDelComplejo(complejoId);

                setCanchas(resultado || []);
            } catch (error) {
                console.error(error);
                setErrorCanchas(
                    error.message || 'No se pudieron cargar las canchas.'
                );
            } finally {
                setCargandoCanchas(false);
            }
        }

        cargarCanchas();
    }, [complejoId]);

    const copiarTelefono = () => {
        navigator.clipboard.writeText(complejo.telefono);
    };

    const cambiarImagen = (direccion) => {
        setImagenSeleccionada((actual) =>
            (actual + direccion + complejo.imagenes.length) %
            complejo.imagenes.length
        );
    };

    // Filtrado provisional por los tipos enviados desde la búsqueda.
    // La disponibilidad real se consultará posteriormente por fecha.
    const canchasFiltradas = busqueda.tipos?.length
        ? canchas.filter((cancha) =>
            busqueda.tipos.includes(cancha.tipo)
        )
        : canchas;

    return (
        <LayoutJugador>
            <section className="complejo">

                {/* Volver */}
                <button
                    type="button"
                    className="complejo__volver"
                    onClick={() => navigate('/reservar')}
                >
                    <ArrowLeft />
                    Volver a complejos
                </button>

                {/* Encabezado */}
                <header className="complejo__encabezado">
                    <div>
                        <h1>
                            <span className="complejo__decoracion">///</span>
                            {complejo.nombre}
                        </h1>

                        <p>
                            <MapPin />
                            {complejo.ciudad}
                        </p>
                    </div>

                    <div className="complejo__encabezado-acciones">
                        <button
                            type="button"
                            className={`complejo__favorito ${
                                favorito
                                    ? 'complejo__favorito--activo'
                                    : ''
                            }`}
                            onClick={() => setFavorito(!favorito)}
                        >
                            <Heart />
                        </button>

                        <div className="complejo__rating">
                            <Star />
                            <strong>{complejo.rating}</strong>
                            <span>({complejo.resenas} reseñas)</span>
                        </div>
                    </div>
                </header>

                {/* Galería e información */}
                <div className="complejo__principal">

                    {/* Galería */}
                    <div className="complejo__galeria">
                        <div className="complejo__imagen-principal">
                            <img
                                src={complejo.imagenes[imagenSeleccionada]}
                                alt={complejo.nombre}
                                className="complejo__foto-principal"
                            />

                            <button
                                type="button"
                                className="complejo__galeria-flecha complejo__galeria-flecha--izquierda"
                                onClick={() => cambiarImagen(-1)}
                            >
                                <ArrowLeft />
                            </button>

                            <button
                                type="button"
                                className="complejo__galeria-flecha complejo__galeria-flecha--derecha"
                                onClick={() => cambiarImagen(1)}
                            >
                                <ArrowRight />
                            </button>
                        </div>

                        <div className="complejo__miniaturas">
                            {complejo.imagenes.map((imagen, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    className={`complejo__miniatura ${
                                        imagenSeleccionada === index
                                            ? 'complejo__miniatura--activa'
                                            : ''
                                    }`}
                                    onClick={() =>
                                        setImagenSeleccionada(index)
                                    }
                                >
                                    <img
                                        src={imagen}
                                        alt={`Imagen ${index + 1}`}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Información */}
                    <article className="complejo__informacion">
                        <h2>Sobre el complejo</h2>

                        <p className="complejo__descripcion">
                            {complejo.descripcion}
                        </p>

                        <div className="complejo__dato">
                            <Phone />
                            <strong>Teléfono</strong>

                            <button
                                type="button"
                                className="complejo__telefono"
                                onClick={copiarTelefono}
                            >
                                {complejo.telefono}
                                <Copy />
                            </button>
                        </div>

                        <div className="complejo__dato">
                            <Goal />
                            <strong>Tipos de cancha</strong>

                            <div className="complejo__etiquetas">
                                {[...new Set(canchas.map((c) => c.tipo))]
                                    .map((tipo) => (
                                        <span key={tipo}>{tipo}</span>
                                    ))}
                            </div>
                        </div>

                        <div className="complejo__dato">
                            <Tag />
                            <strong>Precio</strong>

                            <p>
                                Desde{' '}
                                <span>
                                    $
                                    {canchas.length
                                        ? Math.min(
                                            ...canchas.map((c) =>
                                                Number(c.precio)
                                            )
                                        ).toLocaleString('es-AR')
                                        : 0}
                                    {' / turno'}
                                </span>
                            </p>
                        </div>

                        <div className="complejo__dato">
                            <Clock />
                            <strong>Horarios</strong>

                            <p>{complejo.horarios}</p>
                        </div>
                    </article>
                </div>

                {/* Canchas */}
                <section className="complejo__canchas">
                    <h2>
                        <span className="complejo__decoracion">///</span>
                        Canchas del complejo
                    </h2>

                    {cargandoCanchas && (
                        <p>Cargando canchas...</p>
                    )}

                    {errorCanchas && (
                        <p className="complejo__error">
                            {errorCanchas}
                        </p>
                    )}

                    {!cargandoCanchas &&
                        !errorCanchas &&
                        canchasFiltradas.length === 0 && (
                            <p>
                                No hay canchas disponibles para mostrar
                                en este complejo.
                            </p>
                        )}

                    {!cargandoCanchas &&
                        !errorCanchas &&
                        canchasFiltradas.length > 0 && (
                            <div className="complejo__canchas-lista">
                                {canchasFiltradas.map((cancha, index) => {
                                    const seleccionable =
                                        cancha.estado === 'ACTIVO';

                                    const imagen =
                                        imagenesCanchas[
                                            index % imagenesCanchas.length
                                        ];

                                    return (
                                        <article
                                            key={cancha.id}
                                            className={`complejo__cancha ${
                                                canchaSeleccionada?.id ===
                                                cancha.id
                                                    ? 'complejo__cancha--seleccionada'
                                                    : ''
                                            } ${
                                                !seleccionable
                                                    ? 'complejo__cancha--bloqueada'
                                                    : ''
                                            }`}
                                            onClick={() => {
                                                if (seleccionable) {
                                                    setCanchaSeleccionada(
                                                        cancha
                                                    );
                                                }
                                            }}
                                            role={
                                                seleccionable
                                                    ? 'button'
                                                    : undefined
                                            }
                                            tabIndex={
                                                seleccionable ? 0 : undefined
                                            }
                                            aria-pressed={
                                                seleccionable
                                                    ? canchaSeleccionada?.id ===
                                                        cancha.id
                                                    : undefined
                                            }
                                        >
                                            <div
                                                className={`complejo__estado complejo__estado--${
                                                    seleccionable
                                                        ? 'disponible'
                                                        : 'mantenimiento'
                                                }`}
                                            >
                                                {seleccionable ? (
                                                    <>
                                                        <Check />
                                                        Activa
                                                    </>
                                                ) : (
                                                    <>
                                                        <Wrench />
                                                        Inactiva
                                                    </>
                                                )}
                                            </div>

                                            <img
                                                src={
                                                    cancha.imagen_url ||
                                                    imagen
                                                }
                                                alt={cancha.nombre}
                                                className="complejo__cancha-imagen"
                                            />

                                            <div className="complejo__cancha-info">
                                                <div className="complejo__cancha-datos">
                                                    <div className="complejo__cancha-titulo">
                                                        <Goal />
                                                        <h3>
                                                            {cancha.nombre}
                                                        </h3>
                                                    </div>

                                                    <div className="complejo__cancha-detalle">
                                                        <p>
                                                            {cancha.tipo}
                                                        </p>

                                                        <strong>
                                                            $
                                                            {Number(
                                                                cancha.precio
                                                            ).toLocaleString(
                                                                'es-AR'
                                                            )}
                                                            {' / turno'}
                                                        </strong>
                                                    </div>
                                                </div>

                                                <ArrowRight />
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                </section>

                {/* Reservar */}
                {canchaSeleccionada && (
                    <button
                        type="button"
                        className="complejo__reservar"
                        onClick={() =>
                            navigate('/confirmacion-reserva', {
                                state: {
                                    complejo,
                                    cancha: canchaSeleccionada,
                                    busqueda,
                                },
                            })
                        }
                    >
                        <CalendarDays />
                        Reservar {canchaSeleccionada.nombre}
                    </button>
                )}
            </section>
        </LayoutJugador>
    );
}

export default Complejo;