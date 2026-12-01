const express = require("express");

const authController = require("../controllers/authController");

const router = express.Router();

// Registrar un nuevo usuario
router.post("/registro", authController.registrarUsuario);

module.exports = router;