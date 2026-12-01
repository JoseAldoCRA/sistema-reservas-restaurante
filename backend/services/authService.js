const bcrypt = require("bcrypt");

const usuarioRepository = require("../repositories/usuarioRepository");

const { validarRegistro } = require("../utils/validarRegistro");

// Factor de costo para generar hashes con bcrypt
const RONDAS_BCRYPT = 12;

// Generar error cuando el correo ya esta registrado
function errorCorreoDuplicado() {
    const error = new Error(
        "El correo electronico ya esta registrado"
    );

    error.status = 409;

    return error;
}

// Registrar un nuevo usuario
async function registrarUsuario(datos) {

    // Validar y normalizar los datos recibidos
    const { nombre, correo, password } = validarRegistro(datos);

    // Comprobar si el correo ya esta registrado
    const usuarioExistente =
        await usuarioRepository.obtenerUsuarioPorCorreo(correo);

    if (usuarioExistente) {
        throw errorCorreoDuplicado();
    }

    // Generar el hash de la contraseña
    const password_hash = await bcrypt.hash(
        password,
        RONDAS_BCRYPT
    );

    // Registrar al usuario en PostgreSQL
    try {
        const usuario = await usuarioRepository.registrarUsuario(
            nombre,
            correo,
            password_hash
        );

        return usuario;

    } catch (error) {

        // PostgreSQL: violacion de una restriccion UNIQUE
        if (error.code === "23505") {
            throw errorCorreoDuplicado();
        }

        throw error;
    }
}

module.exports = {
    registrarUsuario,
};