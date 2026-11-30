const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "postgres",
    // Las bases en la nube (Neon) exigen conexión cifrada; la de Docker no
    dialectOptions: process.env.DB_SSL === "true" ? { ssl: { require: true } } : {},
    // En los tests no se imprime cada consulta SQL, para poder leer los resultados
    logging: process.env.NODE_ENV === "test" ? false : console.log,
    }
);

module.exports = sequelize;