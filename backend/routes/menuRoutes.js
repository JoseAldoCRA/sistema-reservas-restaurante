const express = require("express");

const menuController = require("../controllers/menuController");
const autenticarToken = require("../middlewares/autenticarToken");
const autorizarRoles = require("../middlewares/autorizarRoles");

const router = express.Router();

// Consultar los platillos disponibles
router.get(
    "/",
    menuController.obtenerMenusDisponibles
);

// Consultar todos los platillos
router.get(
    "/admin",
    autenticarToken,
    autorizarRoles("administrador"),
    menuController.consultarTodosMenus
);

// Consultar un platillo disponible
router.get(
    "/:id",
    menuController.consultarMenuPorId
);

// Registrar un platillo
router.post(
    "/",
    autenticarToken,
    autorizarRoles("administrador"),
    menuController.registrarMenu
);

// Modificar un platillo
router.put(
    "/:id",
    autenticarToken,
    autorizarRoles("administrador"),
    menuController.modificarMenu
);

// Cambiar disponibilidad
router.patch(
    "/:id/disponibilidad",
    autenticarToken,
    autorizarRoles("administrador"),
    menuController.cambiarDisponibilidadMenu
);

// Eliminar un platillo
router.delete(
    "/:id",
    autenticarToken,
    autorizarRoles("administrador"),
    menuController.eliminarMenu
);

module.exports = router;