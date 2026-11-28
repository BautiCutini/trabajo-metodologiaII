import { NavLink, useNavigate } from 'react-router-dom';
import {
    Home,
    CalendarCheck,
    LayoutGrid,
    Tag,
    BarChart3,
    Users,
    Settings,
    LogOut,
    Building2,
    ChevronDown,
    UserRound
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './LayoutAdmin.css';

const ENCARGADO = 'ENCARGADO';
const ADMIN = 'ADMIN_COMPLEJO';

const OPCIONES = [
    {
        nombre: 'Inicio',
        Icono: Home,
        ruta: '/admin',
        roles: [ENCARGADO, ADMIN],
        fin: true
    },
    {
        nombre: 'Reservas',
        Icono: CalendarCheck,
        ruta: '/admin/reservas',
        roles: [ENCARGADO, ADMIN]
    },
    {
        nombre: 'Canchas',
        Icono: LayoutGrid,
        ruta: '/admin/canchas',
        roles: [ENCARGADO, ADMIN]
    },
    {
        nombre: 'Horarios y precios',
        Icono: Tag,
        ruta: '/admin/horarios',
        roles: [ENCARGADO, ADMIN]
    },
    {
        nombre: 'Estadísticas',
        Icono: BarChart3,
        ruta: '/admin/estadisticas',
        roles: [ADMIN] // Solo administrador de complejo
    },
    {
        nombre: 'Encargados',
        Icono: Users,
        ruta: '/admin/empleados',
        roles: [ADMIN] // Solo administrador de complejo
    },
    {
        nombre: 'Configuración',
        Icono: Settings,
        ruta: '/admin/configuracion',
        roles: [ENCARGADO, ADMIN]
    }
];

const ETIQUETA_ROL = {
    [ENCARGADO]: 'Encargado',
    [ADMIN]: 'Administrador'
};

function LayoutAdmin({ titulo, subtitulo, IconoTitulo, accionDerecha, children }) {
    const { usuario, cerrarSesion } = useAuth();
    const navigate = useNavigate();

    const opciones = OPCIONES.filter((opcion) =>
        opcion.roles.includes(usuario?.rol)
    );

    function salir() {
        cerrarSesion();
        navigate('/login', { replace: true });
    }

    return (
        <div className="panel-admin">
            <aside className="panel-admin__sidebar">
                <div className="panel-admin__logo">
                    <img src="/images/logo-picado.png" alt="Picado" />
                </div>

                <div className="panel-admin__complejo-card">
                    <div className="panel-admin__complejo-icono">
                        <Building2 size={18} />
                    </div>
                    <div className="panel-admin__complejo-texto">
                        <strong>{usuario?.complejo_nombre || 'Complejo Deportivo'}</strong>
                        <span>{usuario?.complejo_sede || 'Norte'}</span>
                    </div>
                    <ChevronDown size={16} className="panel-admin__complejo-flecha" />
                </div>

                <nav className="panel-admin__nav">
                    {opciones.map(({ nombre, Icono, ruta, fin }) => (
                        <NavLink
                            key={ruta}
                            to={ruta}
                            end={fin}
                            className={({ isActive }) =>
                                `panel-admin__link ${isActive ? 'activo' : ''}`
                            }
                        >
                            <Icono size={19} className="panel-admin__link-icono" />
                            <span>{nombre}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="panel-admin__sidebar-footer">
                    <div className="panel-admin__usuario-pill">
                        <UserRound size={17} />
                        <span>{ETIQUETA_ROL[usuario?.rol] || 'Usuario'}</span>
                    </div>

                    <button
                        type="button"
                        className="panel-admin__salir"
                        onClick={salir}
                    >
                        <LogOut size={17} />
                        <span>Cerrar sesión</span>
                    </button>
                </div>
            </aside>

            <main className="panel-admin__principal">
                <div className="panel-admin__fondo" aria-hidden="true" />

                <div className="panel-admin__contenedor">
                    <header className="panel-admin__encabezado">
                        <div className="panel-admin__titulo-grupo">
                            {IconoTitulo && (
                                <div className="panel-admin__titulo-icono">
                                    <IconoTitulo size={32} strokeWidth={1.8} />
                                </div>
                            )}
                            <div>
                                <h1>{titulo}</h1>
                                {subtitulo && <p>{subtitulo}</p>}
                            </div>
                        </div>

                        {accionDerecha && (
                            <div className="panel-admin__encabezado-accion">
                                {accionDerecha}
                            </div>
                        )}
                    </header>

                    <div className="panel-admin__contenido">
                        {children}
                    </div>
                </div>
            </main>

            <nav className="panel-admin__mobile-nav">
                {opciones.slice(0, 5).map(({ nombre, Icono, ruta, fin }) => (
                    <NavLink
                        key={ruta}
                        to={ruta}
                        end={fin}
                        className={({ isActive }) =>
                            `panel-admin__mobile-link ${isActive ? 'activo' : ''}`
                        }
                    >
                        <Icono size={20} />
                        <span>{nombre}</span>
                    </NavLink>
                ))}
            </nav>
        </div>
    );
}

export default LayoutAdmin;