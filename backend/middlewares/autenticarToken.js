const jwt = require("jsonwebtoken");

const redis = require("../config/redis");

const usuarioRepository = require("../repositories/usuarioRepository");

// Verificar la autenticacion del usuario
async function autenticarToken(req, res, next) {

    const autorizacion = req.headers.authorization;

    // Comprobar que se recibio un token Bearer
    if (
        typeof autorizacion !== "string" ||
        !/^Bearer\s+\S+$/i.test(autorizacion)
    ) {
        return res.status(401).json({
            mensaje: "Se requiere un token de autenticacion",
        });
    }

    const token = autorizacion.split(/\s+/)[1];

    const claveSecreta = process.env.JWT_SECRET;

    // Verificar la configuracion de JWT
    if (!claveSecreta || claveSecreta.length < 32) {
        console.error("Configuracion de JWT incorrecta");

        return res.status(500).json({
            mensaje: "Error interno de autenticacion",
        });
    }

    let contenido;

    // Verificar firma y expiracion del JWT
    try {

        contenido = jwt.verify(token, claveSecreta, {
            algorithms: ["HS256"],
        });

    } catch (error) {

        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                mensaje: "El token ha expirado",
            });
        }

        return res.status(401).json({
            mensaje: "El token de autenticacion no es valido",
        });
    }

    // Validar los datos contenidos en el token
    if (
        !contenido ||
        typeof contenido !== "object" ||
        typeof contenido.sub !== "string" ||
        !/^[1-9]\d*$/.test(contenido.sub) ||
        typeof contenido.jti !== "string" ||
        contenido.jti.length === 0 ||
        !Number.isInteger(contenido.exp) ||
        !["cliente", "administrador"].includes(contenido.rol)
    ) {
        return res.status(401).json({
            mensaje: "El contenido del token no es valido",
        });
    }

    const idUsuario = Number(contenido.sub);

    if (
        !Number.isSafeInteger(idUsuario) ||
        idUsuario > 2147483647
    ) {
        return res.status(401).json({
            mensaje: "El identificador del usuario no es valido",
        });
    }

    // Comprobar si el token fue revocado en Redis
    try {

        const claveRevocacion = `jwt:revocado:${contenido.jti}`;

        const tokenRevocado = await redis.exists(claveRevocacion);

        if (tokenRevocado > 0) {
            return res.status(401).json({
                mensaje: "El token ha sido revocado",
            });
        }

    } catch (error) {

        console.error("No fue posible verificar el token en Redis");

        return res.status(503).json({
            mensaje: "El servicio de autenticacion no esta disponible temporalmente",
        });
    }

    // Consultar el estado actual del usuario
    try {

        const usuario =
            await usuarioRepository.obtenerUsuarioPorId(idUsuario);

        if (!usuario) {
            return res.status(401).json({
                mensaje: "El usuario no existe",
            });
        }

        if (!usuario.activo) {
            return res.status(403).json({
                mensaje: "La cuenta se encuentra desactivada",
            });
        }

        // Solicitar un nuevo inicio de sesion si cambio el rol
        if (usuario.rol !== contenido.rol) {
            return res.status(401).json({
                mensaje: "Los permisos de la cuenta han cambiado. Inicia sesion nuevamente",
            });
        }

        // Compartir los datos con los siguientes middlewares
        req.usuario = usuario;

        req.auth = {
            jti: contenido.jti,
            exp: contenido.exp,
        };

        return next();

    } catch (error) {

        console.error("Error al verificar el usuario autenticado");

        return res.status(500).json({
            mensaje: "No fue posible verificar al usuario",
        });
    }
}

module.exports = autenticarToken;