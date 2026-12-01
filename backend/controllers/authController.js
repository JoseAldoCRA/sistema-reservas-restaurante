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

// Iniciar sesion
async function iniciarSesion(req, res) {

    try {

        const resultado = await authService.iniciarSesion(
            req.body
        );

        // Evitar almacenar en cache la respuesta con el token
        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            mensaje: "Sesion iniciada correctamente",
            datos: resultado,
        });

    } catch (error) {

        // Errores de validacion
        if (error.status === 400) {
            return res.status(400).json({
                mensaje: error.message,
            });
        }

        // Credenciales incorrectas
        if (error.status === 401) {
            return res.status(401).json({
                mensaje: error.message,
            });
        }

        // Cuenta desactivada
        if (error.status === 403) {
            return res.status(403).json({
                mensaje: error.message,
            });
        }

        // Error interno del servidor
        console.error(
            "Error al iniciar sesion:",
            error.code || "Error interno"
        );

        return res.status(500).json({
            mensaje: "No fue posible iniciar sesion",
        });
    }
}

// Consultar el perfil del usuario autenticado
function consultarPerfil(req, res) {

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
        mensaje: "Perfil obtenido correctamente",
        datos: req.usuario,
    });
}

// Cerrar la sesion del usuario autenticado
async function cerrarSesion(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        // Obtener los datos del token verificado
        const { jti, exp } = req.auth;

        // Revocar el token mediante Redis
        await authService.cerrarSesion(jti, exp);

        return res.status(200).json({
            mensaje: "Sesion cerrada correctamente",
        });

    } catch (error) {

        // Redis no disponible temporalmente
        if (error.status === 503) {
            return res.status(503).json({
                mensaje: error.message,
            });
        }

        // Error interno del servidor
        console.error("Error al cerrar sesion");

        return res.status(500).json({
            mensaje: "No fue posible cerrar la sesion",
        });
    }
}

module.exports = {
    registrarUsuario,
    iniciarSesion,
    consultarPerfil,
    cerrarSesion,
};