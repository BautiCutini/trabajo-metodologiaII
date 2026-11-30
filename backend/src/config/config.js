require("dotenv").config({
    path: require("path").resolve(__dirname, "../../../.env"),
});

const base = {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "postgres",
    // Las bases en la nube (Neon) exigen conexión cifrada; la de Docker no
    dialectOptions: process.env.DB_SSL === "true" ? { ssl: { require: true } } : {}
};

module.exports = {
    development: {
        ...base,
        database: process.env.DB_NAME,
    },
    // Base separada para los tests de integración: se vacía en cada test
    test: {
        ...base,
        database: process.env.DB_NAME_TEST || "canchas_test",
    },
};