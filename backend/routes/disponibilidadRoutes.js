const express = require('express');
const disponibilidadController = require('../controllers/disponibilidadController');

const router = express.Router();

// Consultar las mesas disponibles
router.get('/', disponibilidadController.obtenerDisponibilidad);

module.exports = router;