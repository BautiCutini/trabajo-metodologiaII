import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    CreditCard,
    CalendarDays,
    Clock,
    MapPin,
    Goal,
    Tag,
    LockKeyhole,
    CheckCircle,
    Wallet,
    Landmark,
} from 'lucide-react';

import LayoutJugador from '../../components/jugador/LayoutJugador';
import './pago.css';
import { crearPago } from '../../services/pago.service';

function Pago() {
    const navigate = useNavigate();
    const location = useLocation();

    const datos = location.state || {};

    const complejo = datos.complejo || {};
    const cancha = datos.cancha || {};
    const fecha = datos.fecha || '';
    const horarioObjeto = datos.horario || {};
    const horario = horarioObjeto.hora_inicio && horarioObjeto.hora_fin
        ? `${horarioObjeto.hora_inicio.slice(0, 5)} - ${horarioObjeto.hora_fin.slice(0, 5)}`
        : '';
    const precio = datos.precio || 0;

    const [metodoPago, setMetodoPago] = useState('mercado-pago');
    const [registrandoPago, setRegistrandoPago] = useState(false);
    const [creandoPago, setCreandoPago] = useState(false);
    const [errorPago, setErrorPago] = useState('');
    const [pagoRegistrado, setPagoRegistrado] = useState(null);



    const registrarPago = async () => {
        setRegistrandoPago(true);
        setErrorPago('');

        try {
            const respuesta = await crearPago({
                reserva_id: datos.reserva?.reserva?.id || datos.reserva?.id,
                monto: precio,
                metodo_pago:
                    metodoPago === 'transferencia'
                        ? 'TRANSFERENCIA'
                        : 'MERCADOPAGO',
            });

            navigate('/reserva-confirmada', {
                state: {
                    complejo,
                    cancha,
                    fecha,
                    horario: horario,
                    precio,
                    metodoPago,
                    pago: respuesta,
                },
            });
        } catch (error) {
            setErrorPago(error.message || 'No se pudo registrar el pago.');
        } finally {
            setRegistrandoPago(false);
        }
    };


    return (
        <LayoutJugador>
            <main className="pago">
                <button
                    className="pago__volver"
                    onClick={() => navigate(-1)}
                >
                    <ArrowLeft />
                    Volver
                </button>

                <header className="pago__header">
                    <h1>
                        <span>///</span> Pagar reserva
                    </h1>
                    <p>Elegí un método de pago para confirmar tu reserva.</p>
                </header>

                <div className="pago__contenido">
                    {/* Métodos de pago */}
                    <section className="pago__metodos">
                        <h2>
                            <CreditCard />
                            Método de pago
                        </h2>

                        <button
                            type="button"
                            className={`pago__metodo ${
                                metodoPago === 'mercado-pago'
                                    ? 'pago__metodo--activo'
                                    : ''
                            }`}
                            onClick={() => setMetodoPago('mercado-pago')}
                        >
                            <Wallet />
                            <div>
                                <strong>Mercado Pago</strong>
                                <p>Tarjeta, transferencia o dinero en cuenta</p>
                            </div>
                            {metodoPago === 'mercado-pago' && <CheckCircle />}
                        </button>

                        <button
                            type="button"
                            className={`pago__metodo ${
                                metodoPago === 'tarjeta'
                                    ? 'pago__metodo--activo'
                                    : ''
                            }`}
                            onClick={() => setMetodoPago('tarjeta')}
                        >
                            <CreditCard />
                            <div>
                                <strong>Tarjeta de crédito o débito</strong>
                                <p>Visa, Mastercard, Amex</p>
                            </div>
                            {metodoPago === 'tarjeta' && <CheckCircle />}
                        </button>

                        <button
                            type="button"
                            className={`pago__metodo ${
                                metodoPago === 'transferencia'
                                    ? 'pago__metodo--activo'
                                    : ''
                            }`}
                            onClick={() => setMetodoPago('transferencia')}
                        >
                            <Landmark />
                            <div>
                                <strong>Transferencia bancaria</strong>
                                <p>Pagá desde tu banco o billetera</p>
                            </div>
                            {metodoPago === 'transferencia' && <CheckCircle />}
                        </button>
                    </section>

                    {/* Cupón */}
                    <section className="pago__cupon">
                        <h2>
                            <Tag />
                            Cupón de descuento
                        </h2>

                        <div className="pago__cupon-form">
                            <input
                                type="text"
                                placeholder="Ingresá tu código"
                            />
                            <button type="button">Aplicar</button>
                        </div>
                    </section>

                    {/* Resumen */}
                    <section className="pago__resumen">
                        <h2>
                            <CalendarDays />
                            Resumen de la reserva
                        </h2>

                        <div className="pago__complejo">
                            <div className="pago__complejo-info">
                                <strong>{complejo.nombre || 'Complejo'}</strong>
                                <span>
                                    <MapPin />
                                    {complejo.ubicacion || complejo.ciudad || ''}
                                </span>
                            </div>
                        </div>

                        <div className="pago__dato">
                            <Goal />
                            <span>Cancha</span>
                            <strong>{cancha.nombre || '—'}</strong>
                        </div>

                        <div className="pago__dato">
                            <Goal />
                            <span>Tipo</span>
                            <strong>{cancha.tipo || '—'}</strong>
                        </div>

                        <div className="pago__dato">
                            <CalendarDays />
                            <span>Fecha</span>
                            <strong>{fecha || '—'}</strong>
                        </div>

                        <div className="pago__dato">
                            <Clock />
                            <span>Horario</span>
                            <strong>{horario || '—'}</strong>
                        </div>

                        <div className="pago__total">
                            <span>Total a pagar</span>
                            <strong>${precio.toLocaleString('es-AR')}</strong>
                        </div>
                    </section>
                </div>

               {/* Error del pago */}
                {errorPago && (
                    <p className="pago__error">
                        {errorPago}
                    </p>
                )}
                
                {/* Pago registrado */}
                {pagoRegistrado && (
                    <div className="pago__mensaje">
                        <p>Pago registrado correctamente.</p>
                        <p>Estado: {pagoRegistrado.estado}</p>
                    </div>
                )}
                
                {/* Botón de pago */}
                <button
                    type="button"
                    className="pago__confirmar"
                    disabled={registrandoPago || pagoRegistrado !== null}
                    onClick={registrarPago}
                >
                    <LockKeyhole />
                    {registrandoPago
                        ? 'Registrando pago...'
                        : pagoRegistrado
                            ? 'Pago registrado'
                                        : 'Registrar pago'}
                </button>
            </main>
        </LayoutJugador>
    );
}

export default Pago;