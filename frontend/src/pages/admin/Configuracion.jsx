import { useCallback, useEffect, useState } from 'react';
import {
    Settings,
    Building2,
    UserRound,
    Lock,
    Save,
    CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import LayoutAdmin from '../../components/admin/LayoutAdmin';
import { listarComplejos, actualizarComplejo } from '../../services/complejo.service';
import { obtenerUsuario, actualizarUsuario } from '../../services/usuario.service';
import './Configuracion.css';

function Configuracion() {
    const { usuario } = useAuth();
    const esAdmin = usuario?.rol === 'ADMIN_COMPLEJO';

    const [cargando, setCargando] = useState(true);
    const [guardandoComplejo, setGuardandoComplejo] = useState(false);
    const [guardandoPerfil, setGuardandoPerfil] = useState(false);

    const [mensajeComplejo, setMensajeComplejo] = useState('');
    const [errorComplejo, setErrorComplejo] = useState('');

    const [mensajePerfil, setMensajePerfil] = useState('');
    const [errorPerfil, setErrorPerfil] = useState('');

    const [complejo, setComplejo] = useState({
        nombre: '',
        direccion: '',
        telefono: '',
        descripcion: ''
    });

    const [perfil, setPerfil] = useState({
        nombre: usuario?.nombre || '',
        apellido: usuario?.apellido || '',
        email: usuario?.email || '',
        telefono: usuario?.telefono || '',
        password: ''
    });

    const cargarDatos = useCallback(async () => {
        setCargando(true);
        try {
            const [listaComplejos, datosUsuario] = await Promise.all([
                usuario?.complejo_id ? listarComplejos() : Promise.resolve([]),
                usuario?.id ? obtenerUsuario(usuario.id) : Promise.resolve(null)
            ]);

            const miComplejo = Array.isArray(listaComplejos)
                ? listaComplejos.find((c) => Number(c.id) === Number(usuario?.complejo_id))
                : null;

            if (miComplejo) {
                setComplejo({
                    nombre: miComplejo.nombre || '',
                    direccion: miComplejo.direccion || '',
                    telefono: miComplejo.telefono || '',
                    descripcion: miComplejo.descripcion || ''
                });
            }

            const u = datosUsuario?.data ?? datosUsuario;
            if (u) {
                setPerfil((prev) => ({
                    ...prev,
                    nombre: u.nombre || prev.nombre,
                    apellido: u.apellido || prev.apellido,
                    email: u.email || prev.email,
                    telefono: u.telefono || ''
                }));
            }
        } catch (err) {
            console.error('Error cargando configuración:', err);
        } finally {
            setCargando(false);
        }
    }, [usuario?.complejo_id, usuario?.id]);

    useEffect(() => {
        cargarDatos();
    }, [cargarDatos]);

    async function guardarComplejo(e) {
        e.preventDefault();
        if (!esAdmin || !usuario?.complejo_id) return;

        setGuardandoComplejo(true);
        setMensajeComplejo('');
        setErrorComplejo('');

        try {
            await actualizarComplejo(usuario.complejo_id, {
                nombre: complejo.nombre.trim(),
                direccion: complejo.direccion.trim(),
                telefono: complejo.telefono.trim(),
                descripcion: complejo.descripcion.trim()
            });
            setMensajeComplejo('Datos del complejo actualizados correctamente.');
        } catch (err) {
            setErrorComplejo(err.message || 'No se pudieron guardar los datos del complejo.');
        } finally {
            setGuardandoComplejo(false);
        }
    }

    async function guardarPerfil(e) {
        e.preventDefault();
        if (!usuario?.id) return;

        setGuardandoPerfil(true);
        setMensajePerfil('');
        setErrorPerfil('');

        try {
            const payload = {
                nombre: perfil.nombre.trim(),
                apellido: perfil.apellido.trim(),
                telefono: perfil.telefono.trim()
            };
            if (perfil.password.trim()) {
                payload.password = perfil.password;
            }

            await actualizarUsuario(usuario.id, payload);
            setPerfil((prev) => ({ ...prev, password: '' }));
            setMensajePerfil('Tu perfil fue actualizado correctamente.');
        } catch (err) {
            setErrorPerfil(err.message || 'No se pudo actualizar tu perfil.');
        } finally {
            setGuardandoPerfil(false);
        }
    }

    return (
        <LayoutAdmin
            titulo="Configuración"
            subtitulo={
                esAdmin
                    ? 'Administrá la información pública de tu complejo y los datos de tu cuenta.'
                    : 'Consultá la información del complejo y actualizá tus datos personales.'
            }
            IconoTitulo={Settings}
        >
            <div className="config-grid">
                {/* TARJETA 1: DATOS DEL COMPLEJO */}
                <section className="config-card">
                    <div className="config-card__header">
                        <div className="config-card__icono">
                            <Building2 size={21} />
                        </div>
                        <div>
                            <h2>Información del complejo</h2>
                            <span>
                                {esAdmin
                                    ? 'Estos datos se muestran a los jugadores al reservar.'
                                    : 'Vista de solo lectura (editable por el administrador).'}
                            </span>
                        </div>
                    </div>

                    {errorComplejo && <div className="config-alerta config-alerta--error">{errorComplejo}</div>}
                    {mensajeComplejo && (
                        <div className="config-alerta config-alerta--ok">
                            <CheckCircle2 size={16} />
                            <span>{mensajeComplejo}</span>
                        </div>
                    )}

                    <form onSubmit={guardarComplejo} className="config-form">
                        <label>
                            <span>Nombre del complejo</span>
                            <input
                                type="text"
                                required
                                disabled={!esAdmin || cargando}
                                value={complejo.nombre}
                                onChange={(e) => setComplejo({ ...complejo, nombre: e.target.value })}
                                placeholder="Ej: Complejo Deportivo Norte"
                            />
                        </label>

                        <label>
                            <span>Dirección</span>
                            <input
                                type="text"
                                disabled={!esAdmin || cargando}
                                value={complejo.direccion}
                                onChange={(e) => setComplejo({ ...complejo, direccion: e.target.value })}
                                placeholder="Calle y número"
                            />
                        </label>

                        <label>
                            <span>Teléfono de contacto</span>
                            <input
                                type="tel"
                                disabled={!esAdmin || cargando}
                                value={complejo.telefono}
                                onChange={(e) => setComplejo({ ...complejo, telefono: e.target.value })}
                                placeholder="Ej: 2914000000"
                            />
                        </label>

                        <label>
                            <span>Descripción</span>
                            <textarea
                                rows={3}
                                disabled={!esAdmin || cargando}
                                value={complejo.descripcion}
                                onChange={(e) => setComplejo({ ...complejo, descripcion: e.target.value })}
                                placeholder="Servicios del predio, estacionamiento, bufé, iluminación..."
                            />
                        </label>

                        {esAdmin && (
                            <div className="config-form__acciones">
                                <button
                                    type="submit"
                                    className="config-btn-guardar"
                                    disabled={guardandoComplejo || cargando}
                                >
                                    <Save size={17} />
                                    <span>{guardandoComplejo ? 'Guardando...' : 'Guardar complejo'}</span>
                                </button>
                            </div>
                        )}
                    </form>
                </section>

                {/* TARJETA 2: MI CUENTA Y SEGURIDAD */}
                <section className="config-card">
                    <div className="config-card__header">
                        <div className="config-card__icono">
                            <UserRound size={21} />
                        </div>
                        <div>
                            <h2>Mi cuenta y seguridad</h2>
                            <span>Actualizá tus datos personales o cambiá tu contraseña.</span>
                        </div>
                    </div>

                    {errorPerfil && <div className="config-alerta config-alerta--error">{errorPerfil}</div>}
                    {mensajePerfil && (
                        <div className="config-alerta config-alerta--ok">
                            <CheckCircle2 size={16} />
                            <span>{mensajePerfil}</span>
                        </div>
                    )}

                    <form onSubmit={guardarPerfil} className="config-form">
                        <div className="config-form__doble">
                            <label>
                                <span>Nombre</span>
                                <input
                                    type="text"
                                    required
                                    disabled={cargando}
                                    value={perfil.nombre}
                                    onChange={(e) => setPerfil({ ...perfil, nombre: e.target.value })}
                                />
                            </label>

                            <label>
                                <span>Apellido</span>
                                <input
                                    type="text"
                                    required
                                    disabled={cargando}
                                    value={perfil.apellido}
                                    onChange={(e) => setPerfil({ ...perfil, apellido: e.target.value })}
                                />
                            </label>
                        </div>

                        <label>
                            <span>Correo electrónico</span>
                            <input
                                type="email"
                                disabled
                                value={perfil.email}
                            />
                        </label>

                        <label>
                            <span>Teléfono personal</span>
                            <input
                                type="tel"
                                disabled={cargando}
                                value={perfil.telefono}
                                onChange={(e) => setPerfil({ ...perfil, telefono: e.target.value })}
                                placeholder="Tu teléfono de contacto"
                            />
                        </label>

                        <label>
                            <span className="config-label-icono">
                                <Lock size={14} /> Nueva contraseña (dejar vacío para mantener)
                            </span>
                            <input
                                type="password"
                                minLength={6}
                                disabled={cargando}
                                value={perfil.password}
                                onChange={(e) => setPerfil({ ...perfil, password: e.target.value })}
                                placeholder="••••••••"
                            />
                        </label>

                        <div className="config-form__acciones">
                            <button
                                type="submit"
                                className="config-btn-guardar"
                                disabled={guardandoPerfil || cargando}
                            >
                                <Save size={17} />
                                <span>{guardandoPerfil ? 'Guardando...' : 'Actualizar cuenta'}</span>
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </LayoutAdmin>
    );
}

export default Configuracion;