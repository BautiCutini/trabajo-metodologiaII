'use strict';

// Carga reservas de ejemplo para los próximos 30 días, así el sistema desplegado
// muestra datos en el mapa, las reservas del jugador y los paneles de los complejos.
// Las fechas se calculan a partir del día en que se corre: siempre quedan a futuro.
// Se puede volver a correr: saltea los turnos que ya están ocupados.

const DIAS_ADELANTE = 30;

// Turnos de la grilla nocturna que se agrega a cada cancha si no los tiene
const TURNOS_NOCHE = [
    ['18:00:00', '19:00:00'],
    ['19:00:00', '20:00:00'],
    ['20:00:00', '21:00:00'],
    ['21:00:00', '22:00:00'],
    ['22:00:00', '23:00:00']
];

// Reservas tomadas por teléfono o en el mostrador (sin usuario en el sistema)
const CLIENTES_MOSTRADOR = [
    ['Martín López', '2914123456'],
    ['Sofía Fernández', '2914234567'],
    ['Lucas Romero', '2914345678'],
    ['Valentina Díaz', '2914456789'],
    ['Tomás Herrera', '2914567890']
];

const EMAILS_JUGADORES = [
    'juan.jugador@example.com',
    'jugador1.demo@example.com',
    'jugador2.demo@example.com'
];

// Número "al azar" pero siempre igual para los mismos datos: correr el seeder
// dos veces el mismo día da el mismo resultado
function azar(...partes) {
    let hash = 0;
    for (const caracter of partes.join('|')) {
        hash = (hash * 31 + caracter.charCodeAt(0)) % 1000003;
    }
    return (hash % 1000) / 1000;
}

// Fecha local en formato YYYY-MM-DD (no toISOString, que la pasa a UTC)
function aTexto(fecha) {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
}

function seSuperponen(a, b) {
    return a.hora_inicio < b.hora_fin && a.hora_fin > b.hora_inicio;
}

module.exports = {
    async up(queryInterface) {
        const consultar = (sql, replacements = {}) =>
            queryInterface.sequelize.query(sql, { replacements, type: queryInterface.sequelize.QueryTypes.SELECT });

        const canchas = await consultar(`
            SELECT c.id, c.precio
            FROM canchas c
            JOIN complejos co ON co.id = c.complejo_id
            WHERE c.estado = 'ACTIVO' AND co.estado = 'ACTIVO'
        `);

        const jugadores = await consultar(
            `SELECT id FROM usuarios WHERE email IN (:emails) AND estado = 'ACTIVO'`,
            { emails: EMAILS_JUGADORES }
        );

        if (canchas.length === 0 || jugadores.length === 0) {
            console.log('No hay canchas o jugadores activos: no se cargan reservas.');
            return;
        }

        // 1. Grilla nocturna: agrega los turnos de 18 a 23 que no choquen con los horarios existentes
        const horariosExistentes = await consultar(`SELECT cancha_id, dia_semana, hora_inicio, hora_fin FROM horarios`);
        const horariosNuevos = [];

        for (const cancha of canchas) {
            for (let dia = 0; dia <= 6; dia++) {
                const delDia = horariosExistentes.filter((h) => h.cancha_id === cancha.id && h.dia_semana === dia);
                for (const [hora_inicio, hora_fin] of TURNOS_NOCHE) {
                    const turno = { hora_inicio, hora_fin };
                    if (!delDia.some((h) => seSuperponen(h, turno))) {
                        horariosNuevos.push({ cancha_id: cancha.id, dia_semana: dia, hora_inicio, hora_fin, estado: true });
                    }
                }
            }
        }

        if (horariosNuevos.length > 0) {
            await queryInterface.bulkInsert('horarios', horariosNuevos);
        }

        // 2. Reservas para los próximos días, salteando los turnos ya ocupados
        const horarios = await consultar(`
            SELECT id, cancha_id, dia_semana, hora_inicio, hora_fin
            FROM horarios
            WHERE estado = true AND cancha_id IN (:canchas)
        `, { canchas: canchas.map((c) => c.id) });

        const hoy = new Date();
        const desde = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
        const hasta = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + DIAS_ADELANTE);

        // Incluye las canceladas: así, si se vuelve a correr, no las duplica
        const ocupadas = await consultar(`
            SELECT cancha_id, to_char(fecha_turno, 'YYYY-MM-DD') AS fecha, hora_inicio, hora_fin
            FROM reservas
            WHERE fecha_turno BETWEEN :desde AND :hasta
        `, { desde: aTexto(desde), hasta: aTexto(hasta) });

        const reservas = [];

        for (let i = 1; i <= DIAS_ADELANTE; i++) {
            const dia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i);
            const fecha = aTexto(dia);

            for (const horario of horarios.filter((h) => h.dia_semana === dia.getDay())) {
                // Más ocupación en los próximos días y los fines de semana
                const ocupacion = (i <= 7 ? 0.55 : 0.35) + ([0, 5, 6].includes(dia.getDay()) ? 0.15 : 0);
                if (azar('ocupa', horario.id, fecha) > ocupacion) continue;

                const turno = { cancha_id: horario.cancha_id, fecha, hora_inicio: horario.hora_inicio, hora_fin: horario.hora_fin };
                const choca = ocupadas.some((r) => r.cancha_id === turno.cancha_id && r.fecha === fecha && seSuperponen(r, turno));
                if (choca) continue;
                ocupadas.push(turno);

                // Estado: las de esta semana casi todas confirmadas; algunas canceladas
                const r = azar('estado', horario.id, fecha);
                const estado = r < 0.08 ? 'CANCELADA' : (r < (i <= 7 ? 0.8 : 0.45) ? 'CONFIRMADA' : 'PENDIENTE');

                // Un 30 % las toma el complejo por teléfono o mostrador
                const porMostrador = azar('origen', horario.id, fecha) < 0.3;
                const cliente = CLIENTES_MOSTRADOR[Math.floor(azar('cliente', horario.id, fecha) * CLIENTES_MOSTRADOR.length)];
                const jugador = jugadores[Math.floor(azar('jugador', horario.id, fecha) * jugadores.length)];

                // Se reservó entre 0 y 10 días antes de hoy
                const diasAntes = Math.floor(azar('creada', horario.id, fecha) * 10);

                reservas.push({
                    fecha_turno: fecha,
                    fecha_reserva: new Date(hoy.getTime() - diasAntes * 24 * 60 * 60 * 1000),
                    hora_inicio: horario.hora_inicio,
                    hora_fin: horario.hora_fin,
                    estado,
                    usuario_id: porMostrador ? null : jugador.id,
                    nombre_contacto: porMostrador ? cliente[0] : null,
                    telefono_contacto: porMostrador ? cliente[1] : null,
                    cancha_id: horario.cancha_id,
                    horario_id: horario.id
                });
            }
        }

        if (reservas.length === 0) {
            console.log('No quedaban turnos libres: no se cargaron reservas nuevas.');
            return;
        }

        const creadas = await queryInterface.bulkInsert('reservas', reservas, { returning: ['id', 'estado', 'cancha_id', 'fecha_reserva'] });

        // 3. Pago de las reservas confirmadas
        const precioDe = Object.fromEntries(canchas.map((c) => [c.id, c.precio]));
        const pagos = creadas
            .filter((r) => r.estado === 'CONFIRMADA')
            .map((r) => ({
                reserva_id: r.id,
                monto: precioDe[r.cancha_id],
                fecha: r.fecha_reserva,
                metodo_pago: azar('metodo', r.id) < 0.6 ? 'MERCADOPAGO' : 'TRANSFERENCIA',
                estado: 'CONFIRMADO',
                comprobante_url: null
            }));

        if (pagos.length > 0) {
            await queryInterface.bulkInsert('pagos', pagos);
        }

        console.log(`Horarios agregados: ${horariosNuevos.length}. Reservas: ${reservas.length}. Pagos: ${pagos.length}.`);
    },

    async down() {
        // Sin vuelta atrás automática: para empezar de cero, ver "Empezar con una base limpia" en el README.
    }
};