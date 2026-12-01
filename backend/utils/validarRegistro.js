// Generar un error de validacion
function errorValidacion(mensaje) {
    const error = new Error(mensaje);
    error.status = 400;

    throw error;
}

// Validar los datos del registro
function validarRegistro(datos) {

    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        errorValidacion("Los datos del registro no son validos");
    }

    const { nombre, correo, password } = datos;

    // Validar nombre
    if (typeof nombre !== "string" || nombre.trim() === "") {
        errorValidacion("El nombre es obligatorio");
    }

    const nombreValidado = nombre.trim();

    if (nombreValidado.length > 100) {
        errorValidacion(
            "El nombre no puede superar los 100 caracteres"
        );
    }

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

    if (Array.from(password).length < 12) {
        errorValidacion(
            "La contraseña debe tener al menos 12 caracteres"
        );
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        errorValidacion(
            "La contraseña supera la longitud permitida"
        );
    }

    // Devolver solamente los datos permitidos
    return {
        nombre: nombreValidado,
        correo: correoValidado,
        password,
    };
}

module.exports = {
    validarRegistro,
};