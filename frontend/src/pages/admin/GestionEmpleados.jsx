import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Users,
    Plus,
    Search,
    UserRound,
    Pencil,
    X
} from 'lucide-react';
import LayoutAdmin from '../../components/admin/LayoutAdmin';
import {
    listarEmpleados,
    crearEmpleado,
    darDeBajaEmpleado
} from '../../services/empleadoservice';
import './GestionEmpleados.css';

function GestionEmpleados() {
    const [encargados, setEncargados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [error, setError] = useState('');
    const [errorModal, setErrorModal] = useState('');
    const [modalAbierto, setModalAbierto] = useState(false);
    const [guardando, setGuardando] = useState(false);

    const [formulario, setFormulario] = useState({
        nombre: '',
        apellido: '',
        email: '',
        telefono: '',
        password: ''
    });

    const cargarEncargados = useCallback(async () => {
        setCargando(true);
        setError('');
        try {
            const respuesta = await listarEmpleados({ limit: 100 });
            const lista = Array.isArray(respuesta) ? respuesta : (respuesta.data ?? []);
            setEncargados(lista);
        } catch (err) {
            setError(err.message || 'No se pudo cargar el listado de encargados.');
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        cargarEncargados();
    }, [cargarEncargados]);

    const encargadosFiltrados = useMemo(() => {
        const q = busqueda.trim().toLowerCase();
        if (!q) return encargados;
        return encargados.filter((item) => {
            const nombreCompleto = `${item.nombre ?? ''} ${item.apellido ?? ''}`.toLowerCase();
            return (
                nombreCompleto.includes(q) ||
                String(item.email ?? '').toLowerCase().includes(q)
            );
        });
    }, [encargados, busqueda]);

    const totales = useMemo(() => {
        const total = encargados.length;
        const activos = encargados.filter((e) => (e.estado ?? 'ACTIVO') === 'ACTIVO').length;
        return {
            total,
            activos,
            desactivados: total - activos
        };
    }, [encargados]);

    function abrirModal() {
        setErrorModal('');
        setModalAbierto(true);
    }

    async function manejarToggleEstado(encargado) {
        const estaActivo = (encargado.estado ?? 'ACTIVO') === 'ACTIVO';

        if (estaActivo) {
            const confirmar = window.confirm(
                `¿Desactivar el acceso de ${encargado.nombre} ${encargado.apellido}?`
            );
            if (!confirmar) return;

            try {
                await darDeBajaEmpleado(encargado.id);
                setEncargados((prev) =>
                    prev.map((item) =>
                        item.id === encargado.id ? { ...item, estado: 'INACTIVO' } : item
                    )
                );
            } catch (err) {
                setError(err.message || 'No se pudo cambiar el estado del encargado.');
            }
        } else {
            setEncargados((prev) =>
                prev.map((item) =>
                    item.id === encargado.id ? { ...item, estado: 'ACTIVO' } : item
                )
            );
        }
    }

    async function manejarCrear(e) {
        e.preventDefault();
        setGuardando(true);
        setErrorModal('');
        try {
            const payload = {
                nombre: formulario.nombre.trim(),
                apellido: formulario.apellido.trim(),
                email: formulario.email.trim(),
                password: formulario.password,
                ...(formulario.telefono.trim() ? { telefono: formulario.telefono.trim() } : {})
            };

            const creado = await crearEmpleado(payload);
            const nuevo = creado?.data ?? creado?.usuario ?? creado;
            if (nuevo && nuevo.id) {
                setEncargados((prev) => [nuevo, ...prev]);
            } else {
                await cargarEncargados();
            }
            setFormulario({ nombre: '', apellido: '', email: '', telefono: '', password: '' });
            setModalAbierto(false);
        } catch (err) {
            setErrorModal(err.message || 'No se pudo agregar el encargado. Revisá los datos.');
        } finally {
            setGuardando(false);
        }
    }

    return (
        <LayoutAdmin
            titulo="Encargados"
            subtitulo="Gestioná los encargados de tu complejo y controlá sus permisos de acceso."
            IconoTitulo={Users}
        >
            <section className="encargados-resumen">
                <div className="encargados-kpi-card">
                    <div className="encargados-kpi-icono">
                        <Users size={30} strokeWidth={1.7} />
                    </div>
                    <div className="encargados-kpi-datos">
                        <strong>{totales.total}</strong>
                        <span>Encargados registrados</span>
                    </div>
                </div>

                <div className="encargados-kpi-card encargados-kpi-card--estados">
                    <div className="encargados-estado-bloque">
                        <div className="encargados-estado-numero">
                            <span className="punto-estado punto-estado--activo" />
                            <strong>{totales.activos}</strong>
                        </div>
                        <span>Activos</span>
                    </div>

                    <div className="encargados-estado-divisor" />

                    <div className="encargados-estado-bloque">
                        <div className="encargados-estado-numero">
                            <span className="punto-estado punto-estado--inactivo" />
                            <strong>{totales.desactivados}</strong>
                        </div>
                        <span>Desactivado</span>
                    </div>
                </div>

                <button
                    type="button"
                    className="encargados-btn-agregar"
                    onClick={abrirModal}
                >
                    <Plus size={19} strokeWidth={2.5} />
                    <span>Agregar encargado</span>
                </button>
            </section>

            {error && (
                <div className="encargados-alerta" role="alert">
                    {error}
                </div>
            )}

            <section className="encargados-panel">
                <div className="encargados-panel__top">
                    <h2>Listado de encargados</h2>

                    <div className="encargados-buscador">
                        <Search size={17} />
                        <input
                            type="text"
                            placeholder="Buscar encargado..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>
                </div>

                <div className="encargados-tabla-wrapper">
                    <table className="encargados-tabla">
                        <thead>
                            <tr>
                                <th>Nombre y apellido</th>
                                <th>Correo electrónico</th>
                                <th>Estado</th>
                                <th className="col-acciones">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cargando ? (
                                <tr>
                                    <td colSpan="4" className="encargados-tabla__estado">
                                        Cargando encargados...
                                    </td>
                                </tr>
                            ) : encargadosFiltrados.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="encargados-tabla__estado">
                                        No se encontraron encargados.
                                    </td>
                                </tr>
                            ) : (
                                encargadosFiltrados.map((encargado) => {
                                    const activo = (encargado.estado ?? 'ACTIVO') === 'ACTIVO';
                                    return (
                                        <tr key={encargado.id}>
                                            <td>
                                                <div className="encargado-celda-nombre">
                                                    <span className="encargado-avatar">
                                                        <UserRound size={16} />
                                                    </span>
                                                    <strong>
                                                        {encargado.nombre} {encargado.apellido}
                                                    </strong>
                                                </div>
                                            </td>
                                            <td className="encargado-celda-email">
                                                {encargado.email}
                                            </td>
                                            <td>
                                                <span
                                                    className={`estado-badge ${
                                                        activo
                                                            ? 'estado-badge--activo'
                                                            : 'estado-badge--inactivo'
                                                    }`}
                                                >
                                                    <span className="estado-badge__dot" />
                                                    {activo ? 'Activo' : 'Desactivado'}
                                                </span>
                                            </td>
                                            <td className="col-acciones">
                                                <div className="encargado-acciones">
                                                    <button
                                                        type="button"
                                                        role="switch"
                                                        aria-checked={activo}
                                                        className={`toggle-switch ${activo ? 'activo' : ''}`}
                                                        onClick={() => manejarToggleEstado(encargado)}
                                                        title={activo ? 'Desactivar' : 'Activar'}
                                                    >
                                                        <span className="toggle-switch__thumb" />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="btn-editar-icono"
                                                        title="Editar encargado"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>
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

            {modalAbierto && (
                <div className="encargados-modal-overlay" onClick={() => setModalAbierto(false)}>
                    <div
                        className="encargados-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="encargados-modal__header">
                            <h3>Nuevo encargado</h3>
                            <button
                                type="button"
                                onClick={() => setModalAbierto(false)}
                                aria-label="Cerrar"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        {errorModal && (
                            <div className="encargados-alerta" role="alert">
                                {errorModal}
                            </div>
                        )}

                        <form onSubmit={manejarCrear} className="encargados-modal__form">
                            <div className="encargados-modal__grid">
                                <label>
                                    <span>Nombre</span>
                                    <input
                                        type="text"
                                        required
                                        value={formulario.nombre}
                                        onChange={(e) =>
                                            setFormulario({ ...formulario, nombre: e.target.value })
                                        }
                                        placeholder="Ej: Matías"
                                    />
                                </label>

                                <label>
                                    <span>Apellido</span>
                                    <input
                                        type="text"
                                        required
                                        value={formulario.apellido}
                                        onChange={(e) =>
                                            setFormulario({ ...formulario, apellido: e.target.value })
                                        }
                                        placeholder="Ej: López"
                                    />
                                </label>
                            </div>

                            <label>
                                <span>Correo electrónico</span>
                                <input
                                    type="email"
                                    required
                                    value={formulario.email}
                                    onChange={(e) =>
                                        setFormulario({ ...formulario, email: e.target.value })
                                    }
                                    placeholder="matias@picado.com"
                                />
                            </label>

                            <label>
                                <span>Teléfono</span>
                                <input
                                    type="tel"
                                    value={formulario.telefono}
                                    onChange={(e) =>
                                        setFormulario({ ...formulario, telefono: e.target.value })
                                    }
                                    placeholder="Ej: 2914000000"
                                />
                            </label>

                            <label>
                                <span>Contraseña inicial</span>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={formulario.password}
                                    onChange={(e) =>
                                        setFormulario({ ...formulario, password: e.target.value })
                                    }
                                    placeholder="Mínimo 6 caracteres"
                                />
                            </label>

                            <div className="encargados-modal__acciones">
                                <button
                                    type="button"
                                    className="btn-cancelar"
                                    onClick={() => setModalAbierto(false)}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="encargados-btn-agregar encargados-btn-agregar--modal"
                                    disabled={guardando}
                                >
                                    {guardando ? 'Guardando...' : 'Crear encargado'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </LayoutAdmin>
    );
}

export default GestionEmpleados;