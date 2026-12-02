const express = require("express");

const estadisticaController = require("../controllers/estadisticaController");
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

// Consultar las estadisticas de demanda de mesas
router.get(
    "/mesas",
    estadisticaController.consultarDemandaMesas
);

module.exports = router;