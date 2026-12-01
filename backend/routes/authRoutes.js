const express = require("express");

const authController = require("../controllers/authController");

const autenticarToken = require("../middlewares/autenticarToken");
const autorizarRoles = require("../middlewares/autorizarRoles");

const {
    limitarRegistro,
    limitarLogin,
} = require("../middlewares/limitarSolicitudes");

const router = express.Router();

// Registrar un nuevo usuario
router.post(
    "/registro",
    limitarRegistro,
    authController.registrarUsuario
);

// Iniciar sesion
router.post(
    "/login",
    limitarLogin,
    authController.iniciarSesion
);

// Consultar perfil del usuario autenticado
router.get(
    "/perfil",
    autenticarToken,
    autorizarRoles("cliente", "administrador"),
    authController.consultarPerfil
);

// Cerrar sesion
router.post(
    "/logout",
    autenticarToken,
    autorizarRoles("cliente", "administrador"),
    authController.cerrarSesion
);

module.exports = router;