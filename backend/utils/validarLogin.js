// Generar un error de validacion
function errorValidacion(mensaje) {
    const error = new Error(mensaje);
    error.status = 400;

    throw error;
}

// Validar los datos del inicio de sesion
function validarLogin(datos) {

    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        errorValidacion("Los datos del inicio de sesion no son validos");
    }

    const { correo, password } = datos;

    // Validar correo electronico
    if (typeof correo !== "string" || correo.trim() === "") {
        errorValidacion("El correo electronico es obligatorio");
    }

    const correoValidado = correo.trim().toLowerCase();

    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoCorreo.test(correoValidado)) {
        errorValidacion("El correo electronico no es valido");
    }

    if (correoValidado.length > 255) {
        errorValidacion(
            "El correo no puede superar los 255 caracteres"
        );
    }

    // Validar password
    if (typeof password !== "string" || password.trim() === "") {
        errorValidacion("La contraseña es obligatoria");
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        errorValidacion(
            "La contraseña supera la longitud permitida"
        );
    }

    return {
        correo: correoValidado,
        password,
    };
}

module.exports = {
    validarLogin,
};