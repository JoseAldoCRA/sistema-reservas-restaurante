const express = require("express");

const menuController = require("../controllers/menuController");
const autenticarToken = require("../middlewares/autenticarToken");
const autorizarRoles = require("../middlewares/autorizarRoles");
const imagenController = require("../controllers/imagenController");
const { rateLimit } = require("express-rate-limit");

const router = express.Router();

// Limitar las cargas de imagenes por administrador
const limitarCargaImagen = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    keyGenerator: (req) => String(req.usuario.id),
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        mensaje: "Demasiadas cargas de imagenes. Intenta mas tarde",
    },
});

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

// Subir una fotografia
router.post(
    "/imagen",
    autenticarToken,
    autorizarRoles("administrador"),
    limitarCargaImagen,
    express.raw({
        type: "application/octet-stream",
        limit: 5 * 1024 * 1024,
        inflate: false,
    }),
    imagenController.subirImagen,
    imagenController.manejarErrorImagen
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