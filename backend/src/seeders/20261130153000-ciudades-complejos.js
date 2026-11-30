'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkUpdate(
            'complejos',
                { ciudad: 'Bahía Blanca' },
                {
                nombre: [
                    'Complejo Deportivo Norte',
                    'Complejo Deportivo Sur',
                    'Complejo Deportivo Central',
                    'COMPLEJO DEMO - RESERVAS MSII'
                    ]
                }
        );

        await queryInterface.bulkInsert('complejos', [
            {
            nombre: 'La Canchita MDQ',
            direccion: 'Av. Juan B. Justo 2850',
            ciudad: 'Mar del Plata',
            telefono: '+54 223 456-7890',
            descripcion: 'Complejo de fútbol con canchas de césped sintético, iluminación profesional y un ambiente ideal para jugar con amigos.',
            imagen_url: null,
            latitud: -38.0245,
            longitud: -57.5575,
            ciudad: 'Mar del Plata',
            estado: 'ACTIVO'
            }
        ]);
    },
    
    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('complejos', {
            nombre: 'La Canchita MDQ'
        });
        await queryInterface.bulkUpdate(
            'complejos',
                { ciudad: 'Sin ciudad' },
                {
                    nombre: [
                        'Complejo Deportivo Norte',
                        'Complejo Deportivo Sur',
                        'Complejo Deportivo Central',
                        'COMPLEJO DEMO - RESERVAS MSII'
                    ]
                }
        );
    }
};