import { useState } from 'react';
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

function Complejo() {
    
    const navigate = useNavigate();
    const location = useLocation();
    const busqueda = location.state?.busqueda || {};
    
    const complejo = {
        nombre: 'La Canchita MDQ',
        ciudad: 'Mar del Plata',
        telefono: '+54 223 456-7890',
        rating: 4.8,
        resenas: 127,
        descripcion:
            'Complejo de fútbol con canchas de césped sintético, iluminación profesional y un ambiente ideal para jugar con amigos.',
        tipos: ['Fútbol 5', 'Fútbol 7'],
        precio: 18000,
        horarios: 'Todos los días · 08:00 a 00:00',
        imagenes: imagenes,
        canchas: [
            {
                id: 1,
                nombre: 'Cancha 1',
                tipo: 'Fútbol 5',
                precio: 18000,
                estado: 'disponible',
                imagen: cancha1,
            },
            {
                id: 2,
                nombre: 'Cancha 2',
                tipo: 'Fútbol 5',
                precio: 18000,
                estado: 'ocupada',
                imagen: cancha2,
            },
            {
                id: 3,
                nombre: 'Cancha 3',
                tipo: 'Fútbol 7',
                precio: 20000,
                estado: 'mantenimiento',
                imagen: cancha3,
            },
            {
                id: 4,
                nombre: 'Cancha 4',
                tipo: 'Fútbol 7',
                precio: 20000,
                estado: 'disponible',
                imagen: cancha4,
            },
        ],
    };

    const [imagenSeleccionada, setImagenSeleccionada] = useState(0);
    const [favorito, setFavorito] = useState(false);
    const [canchaSeleccionada, setCanchaSeleccionada] = useState(null);

    const copiarTelefono = () => {
        navigator.clipboard.writeText(complejo.telefono);
    };

    const cambiarImagen = (direccion) => {
        setImagenSeleccionada((actual) =>
            (actual + direccion + complejo.imagenes.length) %
            complejo.imagenes.length
        );
    };
    
    const [imagenActiva, setImagenActiva] = useState(0);
    
    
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
                                favorito ? 'complejo__favorito--activo' : ''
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
                                    onClick={() => setImagenSeleccionada(index)}
                                >
                                    {imagen && (
                                        <img src={imagen} alt={`Imagen ${index + 1}`} />
                                    )}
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
                                {complejo.tipos.map((tipo) => (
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
                                    ${complejo.precio.toLocaleString('es-AR')} / turno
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

                    <div className="complejo__canchas-lista">
                    {(
                        busqueda.tipos?.length
                            ? complejo.canchas.filter((cancha) =>
                            busqueda.tipos.includes(cancha.tipo)
                            )
                            : complejo.canchas
                    ).map((cancha) => (
                            <article
                                key={cancha.id}
                                className={`complejo__cancha ${
                                canchaSeleccionada?.id === cancha.id
                                    ? 'complejo__cancha--seleccionada'
                                    : ''
                                } ${
                                cancha.estado !== 'disponible'
                                    ? 'complejo__cancha--bloqueada'
                                    : ''
                                }`}
                                onClick={() => {
                                    if (cancha.estado === 'disponible') {
                                        setCanchaSeleccionada(cancha);
                                    }
                                }}
                                role={cancha.estado === 'disponible' ? 'button' : undefined}
                                tabIndex={cancha.estado === 'disponible' ? 0 : undefined}
                                aria-pressed={
                                    cancha.estado === 'disponible'
                                        ? canchaSeleccionada?.id === cancha.id
                                        : undefined
                                }
                            >
                                <div
                                    className={`complejo__estado complejo__estado--${cancha.estado}`}
                                >
                                    {cancha.estado === 'disponible' && (
                                        <>
                                            <Check />
                                            Disponible
                                        </>
                                    )}

                                    {cancha.estado === 'ocupada' && (
                                        <>
                                            <X />
                                            Ocupada
                                        </>
                                    )}

                                    {cancha.estado === 'mantenimiento' && (
                                        <>
                                            <Wrench />
                                            Mantenimiento
                                        </>
                                    )}
                                </div>
                                
                                <img
                                    src={cancha.imagen}
                                    alt={cancha.nombre}
                                    className="complejo__cancha-imagen"
                                />
                                
                                <div className="complejo__cancha-info">
                                    <div className="complejo__cancha-datos">
                                        <div className="complejo__cancha-titulo">
                                            <Goal />
                                            <h3>{cancha.nombre}</h3>
                                        </div>
                                        <div className="complejo__cancha-detalle">
                                            <p>{cancha.tipo}</p>
                                            <strong>${cancha.precio.toLocaleString('es-AR')} / turno</strong>
                                        </div>
                                    </div>
                                    <ArrowRight />
                                </div>
                            </article>
                        ))}
                    </div>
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
