const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");

const redis = require("../config/redis");

const usuarioRepository = require("../repositories/usuarioRepository");

const { validarRegistro } = require("../utils/validarRegistro");
const { validarLogin } = require("../utils/validarLogin");

// Factor de costo de bcrypt
const RONDAS_BCRYPT = 12;

// Hash ficticio para reducir diferencias de tiempo
const HASH_FICTICIO = bcrypt.hashSync(
    randomUUID(),
    RONDAS_BCRYPT
);

// Generar error de correo duplicado
function errorCorreoDuplicado() {
    const error = new Error(
        "El correo electronico ya esta registrado"
    );

    error.status = 409;

    return error;
}

// Generar error de credenciales incorrectas
function errorCredenciales() {
    const error = new Error(
        "El correo electronico o la contraseña son incorrectos"
    );

    error.status = 401;

    return error;
}

// Registrar un nuevo usuario
async function registrarUsuario(datos) {

    const { nombre, correo, password } = validarRegistro(datos);

    const usuarioExistente =
        await usuarioRepository.obtenerUsuarioPorCorreo(correo);

    if (usuarioExistente) {
        throw errorCorreoDuplicado();
    }

    const password_hash = await bcrypt.hash(
        password,
        RONDAS_BCRYPT
    );

    try {

        const usuario = await usuarioRepository.registrarUsuario(
            nombre,
            correo,
            password_hash
        );

        return usuario;

    } catch (error) {

        if (error.code === "23505") {
            throw errorCorreoDuplicado();
        }

        throw error;
    }
}

// Iniciar sesion
async function iniciarSesion(datos) {

    // Validar los datos recibidos
    const { correo, password } = validarLogin(datos);

    // Buscar al usuario
    const usuario =
        await usuarioRepository.obtenerUsuarioPorCorreo(correo);

    // Comparar siempre mediante bcrypt
    const passwordCorrecto = await bcrypt.compare(
        password,
        usuario ? usuario.password_hash : HASH_FICTICIO
    );

    // Rechazar credenciales incorrectas
    if (!usuario || !passwordCorrecto) {
        throw errorCredenciales();
    }

    // Comprobar que la cuenta este activa
    if (!usuario.activo) {

        const error = new Error(
            "La cuenta se encuentra desactivada"
        );

        error.status = 403;

        throw error;
    }

    // Verificar la configuracion de JWT
    const claveSecreta = process.env.JWT_SECRET;

    if (!claveSecreta || claveSecreta.length < 32) {
        throw new Error(
            "La clave secreta de JWT no esta configurada correctamente"
        );
    }

    // Generar el token JWT
    const token = jwt.sign(
        {
            sub: String(usuario.id),
            rol: usuario.rol,
        },
        claveSecreta,
        {
            algorithm: "HS256",
            expiresIn: process.env.JWT_EXPIRES_IN || "1h",
            jwtid: randomUUID(),
        }
    );

    // Devolver token y datos publicos
    return {
        token,
        usuario: {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol,
            activo: usuario.activo,
            fecha_registro: usuario.fecha_registro,
        },
    };
}

// Cerrar sesion y revocar el JWT
async function cerrarSesion(jti, exp) {

    const tiempoActual = Math.floor(Date.now() / 1000);

    const ttl = exp - tiempoActual;

    if (ttl <= 0) {
        return;
    }

    const claveRevocacion = `jwt:revocado:${jti}`;

    try {

        await redis.set(claveRevocacion, "1", {
            ex: ttl,
        });

    } catch (error) {

        console.error(
            "No fue posible revocar el token en Redis"
        );

        const errorServicio = new Error(
            "No fue posible cerrar la sesion temporalmente"
        );

        errorServicio.status = 503;

        throw errorServicio;
    }
}

module.exports = {
    registrarUsuario,
    iniciarSesion,
    cerrarSesion,
};