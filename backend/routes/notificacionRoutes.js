const express = require("express");

const notificacionController = require(
    "../controllers/notificacionController"
);

const autenticarToken = require(
    "../middlewares/autenticarToken"
);

const autorizarRoles = require(
    "../middlewares/autorizarRoles"
);

const router = express.Router();

// Consultar notificaciones propias
// Acceso exclusivo para clientes autenticados
router.get(
    "/",
    autenticarToken,
    autorizarRoles("cliente"),
    notificacionController.consultarNotificaciones
);

module.exports = router;