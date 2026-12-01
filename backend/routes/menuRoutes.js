const express = require('express');
const menuController = require('../controllers/menuController');

const router = express.Router();

// Consultar los platillos disponibles
router.get('/', menuController.obtenerMenusDisponibles);

module.exports = router;