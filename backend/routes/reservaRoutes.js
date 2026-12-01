const express = require("express");

const reservaController = require("../controllers/reservaController");

const autenticarToken = require("../middlewares/autenticarToken");

const autorizarRoles = require("../middlewares/autorizarRoles");

const router = express.Router();

// Crear una reserva
router.post(
    "/",
    autenticarToken,
    autorizarRoles("cliente"),
    reservaController.crearReserva
);

// Consultar reservas propias
router.get(
    "/mis-reservas",
    autenticarToken,
    autorizarRoles("cliente"),
    reservaController.consultarMisReservas
);

// Consultar todas las reservas
router.get(
    "/",
    autenticarToken,
    autorizarRoles("administrador"),
    reservaController.consultarTodasReservas
);

// Consultar el detalle de una reserva
router.get(
    "/:id",
    autenticarToken,
    autorizarRoles("cliente", "administrador"),
    reservaController.consultarReserva
);

// Cancelar una reserva propia
router.patch(
    "/:id/cancelar",
    autenticarToken,
    autorizarRoles("cliente"),
    reservaController.cancelarReserva
);

module.exports = router;