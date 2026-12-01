const authService = require("../services/authService");

// Registrar un nuevo usuario
async function registrarUsuario(req, res) {

    try {

        const usuario = await authService.registrarUsuario(
            req.body
        );

        return res.status(201).json({
            mensaje: "Usuario registrado correctamente",
            datos: usuario,
        });

    } catch (error) {

        // Errores de validacion
        if (error.status === 400) {
            return res.status(400).json({
                mensaje: error.message,
            });
        }

        // Correo electronico duplicado
        if (error.status === 409) {
            return res.status(409).json({
                mensaje: error.message,
            });
        }

        // Error interno del servidor
        console.error(
            "Error al registrar usuario:",
            error.code || "Error interno"
        );

        return res.status(500).json({
            mensaje: "No fue posible registrar al usuario",
        });
    }
}

module.exports = {
    registrarUsuario,
};