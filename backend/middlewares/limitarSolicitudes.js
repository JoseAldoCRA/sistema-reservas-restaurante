const { rateLimit } = require("express-rate-limit");

// Limitar solicitudes de registro
const limitarRegistro = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        mensaje: "Demasiados intentos de registro. Intenta nuevamente en unos minutos",
    },
});

// Limitar solicitudes de inicio de sesion
const limitarLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        mensaje: "Demasiados intentos de inicio de sesion. Intenta nuevamente en unos minutos",
    },
});

module.exports = {
    limitarRegistro,
    limitarLogin,
};