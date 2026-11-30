require('dotenv').config();

const app = require('./app');

const {sequelize} = require ('./models');



async function iniciarServidor() {
    try {
        // Esperamos a que la base de datos esté disponible.
        await sequelize.authenticate();
        console.log('Conexión a la base de datos establecida');

        // Render (y otros hostings) indican el puerto en PORT; en Docker usamos 3001
        const puerto = process.env.PORT || 3001;
        app.listen(puerto, '0.0.0.0', () => {
            console.log(`API en ${puerto}`);
        });
    } catch (error) {
        console.error('No se pudo conectar a la base de datos:', error);
        process.exit(1);
    }
}

iniciarServidor();