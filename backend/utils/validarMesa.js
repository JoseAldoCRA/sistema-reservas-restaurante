const MAXIMO_ENTERO = 2147483647;

function errorValidacion(mensaje) {
    const error = new Error(mensaje);
    error.status = 400;
    return error;
}

function enteroPositivo(valor) {
    return Number.isInteger(valor) &&
        valor > 0 &&
        valor <= MAXIMO_ENTERO;
}

// Validar identificadores recibidos por URL
function validarIdMesa(valor) {

    if (!/^[1-9]\d*$/.test(String(valor))) {
        throw errorValidacion(
            "Identificador de mesa invalido"
        );
    }

    const id = Number(valor);

    if (!enteroPositivo(id)) {
        throw errorValidacion(
            "Identificador de mesa invalido"
        );
    }

    return id;
}

// Validar los datos de una mesa
function validarMesa(datos) {

    if (
        !datos ||
        typeof datos !== "object" ||
        Array.isArray(datos)
    ) {
        throw errorValidacion(
            "Los datos de la mesa son invalidos"
        );
    }

    const { numero, capacidad } = datos;

    if (!enteroPositivo(numero)) {
        throw errorValidacion(
            "El numero de mesa debe ser un entero positivo"
        );
    }

    if (!enteroPositivo(capacidad)) {
        throw errorValidacion(
            "La capacidad debe ser un entero positivo"
        );
    }

    return {
        numero,
        capacidad,
    };
}

// Validar el estado operativo
function validarEstadoMesa(datos) {

    if (typeof datos?.activa !== "boolean") {
        throw errorValidacion(
            "El estado activa debe ser booleano"
        );
    }

    return datos.activa;
}

module.exports = {
    validarIdMesa,
    validarMesa,
    validarEstadoMesa,
};