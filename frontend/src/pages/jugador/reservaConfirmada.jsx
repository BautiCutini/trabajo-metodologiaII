import { useLocation, useNavigate } from 'react-router-dom';
import {
    CheckCircle,
    Building2,
    Goal,
    CalendarDays,
    Clock,
    CreditCard,
    Coins,
    Ticket,
    Home,
} from 'lucide-react';

import LayoutJugador from '../../components/jugador/LayoutJugador';
import './reservaConfirmada.css';

function ReservaConfirmada() {
    const navigate = useNavigate();
    const location = useLocation();

    const datos = location.state || {};
    const reservaId = datos.pago?.reserva_id || datos.pago?.reserva?.id;

    const complejo = datos.complejo || {};
    const cancha = datos.cancha || {};
    const fecha = datos.fecha || '';
    const horario = datos.horario || '';
    const precio = datos.precio || 0;
    const metodoPago = datos.metodoPago || '';
    const estadoPago = datos.pago?.estado || 'PENDIENTE';

    const metodos = {
        'mercado-pago': 'Mercado Pago',
        tarjeta: 'Tarjeta de crédito o débito',
        transferencia: 'Transferencia bancaria',
    };

    return (
        <LayoutJugador>
            <main className="reserva-confirmada">
                {/* Resultado de la reserva */}
                <section className="reserva-confirmada__header">
                    <CheckCircle className="reserva-confirmada__icono" />

                    <h1>
                        {estadoPago === 'CONFIRMADO'
                            ? '¡Reserva confirmada!'
                            : '¡Reserva realizada!'}
                    </h1>

                    <p>
                        {estadoPago === 'CONFIRMADO'
                            ? 'Tu pago fue confirmado y tu reserva está asegurada.'
                            : 'Tu reserva fue registrada. El pago está pendiente de confirmación.'}
                    </p>
                </section>

                {/* Comprobante */}
                <section className="reserva-confirmada__comprobante">
                    <div className="reserva-confirmada__datos">
                        <div className="reserva-confirmada__titulo">
                            <Ticket />
                            <h2>Reserva #{reservaId || '—'}</h2>

                            <span className="reserva-confirmada__estado">
                                <CheckCircle />
                                {estadoPago === 'CONFIRMADO' ? 'Pagada' : 'Pendiente'}
                            </span>
                        </div>

                        <div className="reserva-confirmada__dato">
                            <Building2 />
                            <span>Complejo</span>
                            <strong>
                                {complejo.nombre || '—'}
                            </strong>
                        </div>

                        <div className="reserva-confirmada__dato">
                            <Goal />
                            <span>Cancha</span>
                            <strong>
                                {cancha.nombre || '—'}
                            </strong>
                        </div>

                        <div className="reserva-confirmada__dato">
                            <Goal />
                            <span>Tipo</span>
                            <strong>
                                {cancha.tipo || '—'}
                            </strong>
                        </div>

                        <div className="reserva-confirmada__dato">
                            <CalendarDays />
                            <span>Fecha</span>
                            <strong>{fecha || '—'}</strong>
                        </div>

                        <div className="reserva-confirmada__dato">
                            <Clock />
                            <span>Horario</span>
                            <strong>{horario || '—'}</strong>
                        </div>

                        <div className="reserva-confirmada__dato">
                            <CreditCard />
                            <span>Método de pago</span>
                            <strong>
                                {metodos[metodoPago] || metodoPago || '—'}
                            </strong>
                        </div>

                        <div className="reserva-confirmada__dato reserva-confirmada__dato--precio">
                            <Coins />
                            <span>Importe de la reserva</span>
                            <strong>
                                ${precio.toLocaleString('es-AR')}
                            </strong>
                        </div>
                    </div>

                    {/* Ticket visual */}
                    <aside className="reserva-confirmada__ticket">
                        <h3>Comprobante de reserva</h3>

                        <div className="reserva-confirmada__ticket-icono">
                            <CheckCircle />
                        </div>

                        <strong>#PIC-{reservaId || '—'}</strong>

                        <p>Guardá este número como referencia.</p>
                    </aside>
                </section>

                {/* Acciones */}
                <div className="reserva-confirmada__acciones">
                    <button
                        type="button"
                        className="reserva-confirmada__inicio"
                        onClick={() => navigate('/')}
                    >
                        <Home />
                        Volver al inicio
                    </button>

                    <button
                        type="button"
                        className="reserva-confirmada__reservas"
                        onClick={() => navigate('/reservas')}
                    >
                        <CalendarDays />
                        Ver mis reservas
                    </button>
                </div>
            </main>
        </LayoutJugador>
    );
}

export default ReservaConfirmada;