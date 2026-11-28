import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RutaProtegida from './RutaProtegida';
import Login from '../pages/auth/Login';
import Registro from '../pages/auth/Registro';
import Inicio from '../pages/jugador/Inicio';
import Perfil from '../pages/jugador/Perfil';
import Mapa from '../pages/jugador/Mapa';
import Reservas from '../pages/jugador/Reservas';
<<<<<<< HEAD
import Dashboard from '../pages/admin/Dashboard';
import GestionHorarios from '../pages/admin/GestionHorarios';
import GestionCanchas from '../pages/admin/GestionCanchas';
import GestionReservas from '../pages/admin/GestionReservas';
import GestionEmpleados from '../pages/admin/GestionEmpleados';
import Estadisticas from '../pages/admin/Estadisticas';
import LayoutPanel from '../components/panel/LayoutPanel';
import Usuarios from '../pages/plataforma/Usuarios';
import Complejos from '../pages/plataforma/Complejos';

function InicioSegunRol() {
    const { usuario } = useAuth();

    if (usuario?.rol === 'ADMIN_COMPLEJO' || usuario?.rol === 'ENCARGADO') {
        return <Navigate to="/admin" replace />;
    }

    if (usuario?.rol === 'ADMIN_PLATAFORMA') {
        return <Navigate to="/plataforma/usuarios" replace />;
    }

    return <Inicio />;
}
=======
import LayoutPanel from '../components/panel/LayoutPanel';
import Usuarios from '../pages/plataforma/Usuarios';
import Complejos from '../pages/plataforma/Complejos';
>>>>>>> 7ab0cd4b00c209af82542b3bfbd42c299359651b

function AppRoutes() {
    return (
        <Routes>
            {/* Públicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />

<<<<<<< HEAD
            {/* Ruta raíz inteligente según rol */}
            <Route element={<RutaProtegida roles={['JUGADOR', 'ENCARGADO', 'ADMIN_COMPLEJO', 'ADMIN_PLATAFORMA']} />}>
                <Route path="/" element={<InicioSegunRol />} />
            </Route>

            {/* Jugadores */}
            <Route element={<RutaProtegida roles={['JUGADOR', 'ENCARGADO', 'ADMIN_COMPLEJO']} />}>
=======
            {/* Jugadores, y por ahora también el personal de los complejos hasta que tengan su panel.
            El administrador de la plataforma no entra acá: RutaProtegida lo manda a su panel */}
            <Route element={<RutaProtegida roles={['JUGADOR', 'ENCARGADO', 'ADMIN_COMPLEJO']} />}>
                <Route path="/" element={<Inicio />} />
>>>>>>> 7ab0cd4b00c209af82542b3bfbd42c299359651b
                <Route path="/perfil" element={<Perfil />} />
                <Route path="/mapa" element={<Mapa />} />
                <Route path="/reservar" element={<Reservas />} />
            </Route>

<<<<<<< HEAD
            {/* Rutas compartidas entre Encargado (gerente) y Admin de Complejo */}
            <Route element={<RutaProtegida roles={['ENCARGADO', 'ADMIN_COMPLEJO']} />}>
                <Route path="/admin" element={<Dashboard />} />
                <Route path="/admin/reservas" element={<GestionReservas />} />
                <Route path="/admin/canchas" element={<GestionCanchas />} />
                <Route path="/admin/horarios" element={<GestionHorarios />} />
            </Route>

            {/* Rutas EXCLUSIVAS del Administrador de Complejo */}
            <Route element={<RutaProtegida roles={['ADMIN_COMPLEJO']} />}>
                <Route path="/admin/estadisticas" element={<Estadisticas />} />
                <Route path="/admin/empleados" element={<GestionEmpleados />} />
            </Route>

=======
>>>>>>> 7ab0cd4b00c209af82542b3bfbd42c299359651b
            {/* Administrador de la plataforma */}
            <Route element={<RutaProtegida roles={['ADMIN_PLATAFORMA']} />}>
                <Route element={<LayoutPanel />}>
                    <Route path="/plataforma/usuarios" element={<Usuarios />} />
                    <Route path="/plataforma/complejos" element={<Complejos />} />
                </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default AppRoutes;