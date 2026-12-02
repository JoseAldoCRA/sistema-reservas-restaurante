const express = require("express");

const mesaController = require("../controllers/mesaController");
const autenticarToken = require("../middlewares/autenticarToken");
const autorizarRoles = require("../middlewares/autorizarRoles");

const router = express.Router();

// Evitar almacenar respuestas administrativas
router.use((req, res, next) => {

    res.set("Cache-Control", "no-store");

    next();
});

// Proteger todas las rutas
router.use(
    autenticarToken,
    autorizarRoles("administrador")
);

// Consultar todas las mesas
router.get(
    "/",
    mesaController.consultarMesas
);

// Consultar una mesa
router.get(
    "/:id",
    mesaController.consultarMesaPorId
);

// Registrar una mesa
router.post(
    "/",
    mesaController.registrarMesa
);

// Modificar una mesa
router.put(
    "/:id",
    mesaController.modificarMesa
);

// Cambiar estado operativo
router.patch(
    "/:id/estado",
    mesaController.cambiarEstadoMesa
);

// Eliminar logicamente una mesa
router.delete(
    "/:id",
    mesaController.eliminarMesa
);

module.exports = router;