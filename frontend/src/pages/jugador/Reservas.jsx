import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
    MapPin,
    ChevronDown,
    SlidersHorizontal,
    Goal,
    X,
    CalendarDays,
    Clock,
    RotateCcw,
    ArrowRight,
    Search,
    Check,
    Heart,
    Star,
} from 'lucide-react';

import LayoutJugador from '../../components/jugador/LayoutJugador';
import './reservas.css';
import { listarComplejos } from '../../services/complejo.service';

function Reservas() {
    
    const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
    const [fechaSeleccionada, setFechaSeleccionada] = useState('');
    const [filtrosAplicados, setFiltrosAplicados] = useState(null);
    const [complejos, setComplejos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    
    
    useEffect(() => {
        const cargarComplejos = async () => {
            try {
                setCargando(true);
                const datos = await listarComplejos();
                setComplejos(datos);
            } catch (error) {
                setError(error.message || 'Error al cargar los complejos');
            } finally {
                setCargando(false);
            }
            const datos = await listarComplejos();
            setComplejos(datos);
            console.log('DATOS DEL BACKEND:', datos);
        };
        
        cargarComplejos();
    }, []);
    
    const limpiarFiltros = () => {
        setFechaSeleccionada('');
        setHorariosSeleccionados([]);
        setTiposSeleccionados([]);
        setFiltrosAplicados(null);
    };
    
    const aplicarFiltros = () => {
        setFiltrosAplicados({
            fecha: fechaSeleccionada,
            horarios: [...horariosSeleccionados],
            tipos: [...tiposSeleccionados],
        });
    
        setFiltrosAbiertos(false);
    };
    
    const [horariosSeleccionados, setHorariosSeleccionados] = useState([]);
    const horarios = [
        '07:00hs', '08:00hs', '09:00hs', '10:00hs',
        '11:00hs', '12:00hs', '13:00hs', '14:00hs',
        '15:00hs', '16:00hs', '17:00hs', '18:00hs',
        '19:00hs', '20:00hs', '21:00hs', '22:00hs', 
        '23:00hs', '24:00hs', '01:00hs',
    ];
    const seleccionarHorario = (horario) => {
        setHorariosSeleccionados((previos) =>
            previos.includes(horario)
                ? previos.filter((h) => h !== horario)
                : [...previos, horario]
        );
    };
    
    const [tiposSeleccionados, setTiposSeleccionados] = useState([]);
    
    const tiposCancha = ['Fútbol 5', 'Fútbol 7', 'Fútbol 9', 'Fútbol 11'];
    
    const seleccionarTipo = (tipo) => {
        setTiposSeleccionados((previos) =>
            previos.includes(tipo)
                ? previos.filter((t) => t !== tipo)
                : [...previos, tipo]
            );
        };
    
    const [ciudadSeleccionada, setCiudadSeleccionada] = useState('');
    const [selectorCiudadAbierto, setSelectorCiudadAbierto] = useState(false);
    const [busquedaCiudad, setBusquedaCiudad] = useState('');
    
    const ciudades = [
        'Mar del Plata',
        'Buenos Aires',
        'La Plata',
        'Tandil',
        'Balcarce',
        'Necochea',
        'Bahía Blanca',
        'Córdoba',
        'Rosario',
        'Mendoza',
    ];
    
    const ciudadesFiltradas = ciudades.filter((ciudad) =>
        ciudad.toLowerCase().includes(busquedaCiudad.toLowerCase())
    );
    
    const seleccionarCiudad = (ciudad) => {
        setCiudadSeleccionada(ciudad);
        setSelectorCiudadAbierto(false);
        setBusquedaCiudad('');
        limpiarFiltros();
    };
    
    /* const complejos = [
        {
            id: 1,
            nombre: 'La Canchita MDQ',
            ciudad: 'Mar del Plata',
            imagen: '/images/complejo-norte.jpg',
            rating: 4.8,
            tipos: ['Fútbol 5', 'Fútbol 7'],
            precio: 18000,
        },
        {
            id: 2,
            nombre: 'Complejo Los Pinos',
            ciudad: 'Mar del Plata',
            imagen: '/images/complejo-norte.jpg',
            rating: 4.6,
            tipos: ['Fútbol 5', 'Fútbol 7', 'Fútbol 9'],
            precio: 20000,
        },
        {
            id: 3,
            nombre: 'El Potrero',
            ciudad: 'Mar del Plata',
            imagen: '/images/complejo-norte.jpg',
            rating: 4.7,
            tipos: ['Fútbol 5', 'Fútbol 7'],
            precio: 22000,
        },
        {
            id: 4,
            nombre: 'MDQ Fútbol',
            ciudad: 'Mar del Plata',
            imagen: '/images/complejo-norte.jpg',
            rating: 4.5,
            tipos: ['Fútbol 5', 'Fútbol 7', 'Fútbol 11'],
            precio: 17000,
        },
        {
            id: 5,
            nombre: 'Complejo Norte',
            ciudad: 'Mar del Plata',
            imagen: '/images/complejo-norte.jpg',
            rating: 4.9,
            tipos: ['Fútbol 5', 'Fútbol 7'],
            precio: 15000,
        },
        {
            id: 6,
            nombre: 'Zona F5',
            ciudad: 'Mar del Plata',
            imagen: '/images/complejo-norte.jpg',
            rating: 4.6,
            tipos: ['Fútbol 5'],
            precio: 24000,
        },
    ];
    */
    const complejosFiltrados = complejos.filter(
        (complejo) => complejo.ciudad === ciudadSeleccionada
    );
    
    const navigate = useNavigate();
    
    return (
        <LayoutJugador>
            <section className="reservas">
            
                {/* Encabezado */}
                <header className="reservas__encabezado">
                    <h1>
                        <span className="reservas__decoracion">///</span>
                        Complejos
                    </h1>
                    
                    <p>Encontrá canchas cerca de vos.</p>
                </header>
                
                {/* Buscador y filtros */}
                <div className="reservas__busqueda">
                
                    <div className="reservas__selector-ciudad-contenedor">
                        <button
                            type="button"
                            className="reservas__selector-ciudad"
                            onClick={() => setSelectorCiudadAbierto((previo) => !previo)}
                        >
                            <MapPin className="reservas__icono-ubicacion" />
                            <span>
                                {ciudadSeleccionada || 'Seleccioná tu ciudad'}
                            </span>
                            <ChevronDown
                                className={`reservas__flecha ${
                                    selectorCiudadAbierto ? 'reservas__flecha--abierta' : ''
                                }`}
                            />
                        </button>
                        {selectorCiudadAbierto && (
                            <div className="reservas__dropdown-ciudad">
                                <div className="reservas__buscador-ciudad">
                                    <Search />
                                    <input
                                        type="text"
                                        placeholder="Buscar ciudad..."
                                        value={busquedaCiudad}
                                        onChange={(e) => setBusquedaCiudad(e.target.value)}
                                    />
                                </div>
                                <div className="reservas__lista-ciudades">
                                    {ciudadesFiltradas.map((ciudad) => (
                                        <button
                                            key={ciudad}
                                            type="button"
                                            className={`reservas__opcion-ciudad ${
                                                ciudadSeleccionada === ciudad
                                                    ? 'reservas__opcion-ciudad--activa'
                                                    : ''
                                            }`}
                                            onClick={() => seleccionarCiudad(ciudad)}
                                        >
                                            <MapPin />
                                            <span>{ciudad}</span>
                                            {ciudadSeleccionada === ciudad && (
                                                <Check />
                                            )}
                                        </button>
                                    ))}
                                    {ciudadesFiltradas.length === 0 && (
                                        <p className="reservas__ciudades-sin-resultados">
                                            No se encontraron ciudades.
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                    <button
                        type="button"
                        className="reservas__boton-filtros"
                        onClick={() => setFiltrosAbiertos(true)}
                    >
                        <SlidersHorizontal />
                        <span>Filtrar por</span>
                    </button>
                </div>
                
                {/* Listado de complejos */}
                {ciudadSeleccionada && (
                    <section className="reservas__resultados">
                        <h2 className="reservas__resultados-titulo">
                            <span>{complejosFiltrados.length}</span> complejos en {ciudadSeleccionada}
                        </h2>
                        <div className="reservas__lista-complejos">
                            {complejosFiltrados.map((complejo) => (
                                <article
                                    key={complejo.id}
                                    className="reservas__card-complejo"
                                >
                                    {/* Imagen y favorito */}
                                    <div className="reservas__card-imagen">
                                        {complejo.imagen ? (
                                            <img
                                                src={complejo.imagen}
                                                alt={complejo.nombre}
                                            />
                                        ) : (
                                            <div className="reservas__imagen-placeholder">
                                                <Goal />
                                            </div>
                                        )}
                                        <button
                                            type="button"
                                            className="reservas__favorito"
                                            aria-label="Agregar a favoritos"
                                        >
                                            <Heart />
                                        </button>
                                    </div>
                                    {/* Información del complejo */}
                                    <div className="reservas__card-informacion">
                                        <h3>{complejo.nombre}</h3>
                                        <p className="reservas__card-ubicacion">
                                            <MapPin />
                                            {complejo.ciudad}
                                        </p>
                                        <p className="reservas__card-rating">
                                            <Star />
                                            {complejo.rating}
                                        </p>
                                    </div>
                                    {/* Tipos de cancha */}
                                    <div className="reservas__card-tipos">
                                        <h4>Canchas disponibles</h4>
                                        <div className="reservas__card-tipos-lista">
                                            {(complejo.tipos || []).map((tipo) => (
                                                <span
                                                    key={tipo}
                                                    className="reservas__tipo-etiqueta"
                                                >
                                                    <Goal />
                                                    {tipo}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    {/* Horario */}
                                    <div className="reservas__card-horario">
                                        <span>Desde</span>
                                        <p>
                                            ${(complejo.precio ?? 0).toLocaleString('es-AR')}
                                        </p>
                                    </div>
                                    {/* Acción */}
                                    <button
                                        type="button"
                                        className="reservas__ver-complejo"
                                        onClick={() =>
                                            navigate('/complejo', {
                                                state: {
                                                    complejo,
                                                    busqueda: filtrosAplicados,
                                                },
                                            })
                                        }
                                    >
                                        Ver complejo
                                        <ArrowRight />
                                    </button>
                                </article>
                            ))}
                        </div>
                    </section>
                )}
                
                {/* Modal de filtros */}
                {filtrosAbiertos && (
                    <div className="reservas__overlay">
                        <div className="reservas__modal">
                            {/* Encabezado del modal */}
                            <header className="reservas__modal-encabezado">
                                <div className="reservas__modal-titulo">
                                    <SlidersHorizontal />
                                    <h2>Filtrar por</h2>
                                </div>
                                
                                <button
                                    type="button"
                                    className="reservas__modal-cerrar"
                                    onClick={() => setFiltrosAbiertos(false)}
                                >
                                    <X />
                                </button>
                            </header>
                            {/* Contenido del modal */}
                            <div className="reservas__modal-contenido">
                                {/* Fecha */}
                                <section className="reservas__modal-seccion">
                                    <h3>
                                        <CalendarDays />
                                        Fecha
                                    </h3>
                                    <input
                                        type="date"
                                        className="reservas__modal-fecha"
                                        onChange={(e) => setFechaSeleccionada(e.target.value)}
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                </section>
                                
                                {/* Horarios deseados */}
                                <section className="reservas__modal-seccion reservas__modal-horarios">
                                    <h3>
                                        <Clock />
                                        Horarios deseados
                                    </h3>
                                    <div className="reservas__horarios-lista">
                                        {horarios.map((horario) => (
                                            <button
                                                key={horario}
                                                type="button"
                                                className={`reservas__horario ${
                                                    horariosSeleccionados.includes(horario)
                                                    ? 'reservas__horario--activo'
                                                    : ''
                                                }`}
                                                onClick={() => seleccionarHorario(horario)}
                                            >
                                                {horario}
                                            </button>
                                        ))}
                                    </div>
                                </section>
                                {/* Tipo de cancha */}
                                <section className="reservas__modal-seccion">
                                    <div className="reservas__modal-subtitulo">
                                        <Goal />
                                        <h3>Tipo de cancha</h3>
                                    </div>
                                    <div className="reservas__tipos-cancha">
                                        {(tiposCanchas ?? []).map((tipo) => (
                                            <button
                                                key={tipo}
                                                type="button"
                                                className={`reservas__tipo-cancha ${
                                                    tiposSeleccionados.includes(tipo)
                                                        ? 'reservas__tipo-cancha--activo'
                                                        : ''
                                                }`}
                                                onClick={() => seleccionarTipo(tipo)}
                                            >
                                                ⚽ {tipo}
                                            </button>
                                        ))}
                                    </div>
                                </section>
                                {/* Acciones de filtros */}
                                <div className="reservas__modal-acciones">
                                    <button
                                        type="button"
                                        className="reservas__limpiar-filtros"
                                        onClick={limpiarFiltros}
                                    >        
                                        <RotateCcw />
                                        Limpiar filtros
                                    </button>
                                    <button
                                        type="button"
                                        className="reservas__aplicar-filtros"
                                        onClick={aplicarFiltros}
                                    >
                                        Aplicar filtros
                                        <ArrowRight />
                                    </button>
                                </div>
                                
                            </div>
                        </div>
                    </div>
                )}
                
            </section>
        </LayoutJugador>
    );
}

export default Reservas;