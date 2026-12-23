import { Link } from 'react-router-dom';
import { UserRound, ArrowRight, Lightbulb } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './inicio/inicio.css';

import Sidebar from '../../components/jugador/Sidebar';
import BottomNav from '../../components/jugador/BottomNav';
import AccesosRapidos from '../../components/jugador/AccesosRapidos';
import ProximaReserva from '../../components/jugador/ProximaReserva';
import CanchaCard from '../../components/jugador/CanchaCard';
import ActividadReciente from '../../components/jugador/ActividadReciente';

function Inicio() {
    const { usuario } = useAuth();
        return (
            <div className="inicio-layout">
                <Sidebar />

                <main className="inicio">
                    <header className="inicio__header">
                        <div>
                            <h1>Hola, {usuario?.nombre || 'Jugador'} 👋</h1>
                            <p>¿Listo para jugar?</p>
                        </div>
                    
                        <Link
                            to="/perfil"
                            className="inicio__perfil"
                            aria-label="Mi perfil"
                        >
                            {usuario?.imagen_url ? (
                                <img
                                    src={usuario.imagen_url}
                                    alt={`Foto de ${usuario.nombre} ${usuario.apellido}`}
                                />
                            ) : (
                                <UserRound size={24} />
                            )}
                        </Link>
                    </header>
                
                    <AccesosRapidos />
                
                    <section className="inicio__contenido">
                        
                        <div className="inicio__principal">
                            <ProximaReserva />

                            <section className="inicio__recomendadas">
                                <div className="inicio__titulo-seccion">
                                    <h2>Canchas recomendadas</h2>
                                    <a href="/complejos">
                                        Ver más <ArrowRight size={17} />
                                    </a>
                                </div>

                                <div className="inicio__grid-canchas">
                                    <CanchaCard />
                                    <CanchaCard />
                                    <CanchaCard />
                                </div>
                            </section>
                        </div>    
                        <div className="inicio__columna-promocional">
                            <section className="inicio__promocional">
                                <div className="inicio__promo-texto">
                                    <h2>
                                        Encontrá, reservá
                                    <br />
                                        y <span>jugá</span>
                                    </h2>
                                    
                                    <p>
                                        Canchas, complejos y tus reservas
                                        en un solo lugar.
                                    </p>
                                </div>
                            </section>
                            
                            <section className="inicio__tip">
                                <div className="inicio__tip-titulo">
                                        <Lightbulb size={35} />
                                        <h3>Tip de Picado</h3>
                                </div>
                                <p>
                                    Buscá complejos por ubicación, elegí el día y horario que más te convenga y reservá tu próximo partido en pocos pasos.
                                </p>
                            </section>
                        </div>
                        
                        <aside className="inicio__lateral">
                            <ActividadReciente />
                        </aside>
                    </section>
                </main>
            <BottomNav />
        </div>
    );
}

export default Inicio;