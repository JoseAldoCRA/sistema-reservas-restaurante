const { randomUUID } = require("crypto");
const redis = require("../config/redis");

// Adquirir un bloqueo distribuido
async function adquirirBloqueo(mesaId, fecha, hora) {

    const clave = `bloqueo:${mesaId}:${fecha}:${hora}`;

    const propietario = randomUUID();

    const ttl = Number(
        process.env.BLOQUEO_RESERVA_TTL ?? 10
    );

    if (!Number.isSafeInteger(ttl) || ttl <= 0) {
        throw new Error(
            "El TTL del bloqueo no es valido"
        );
    }

    let resultado;

    try {

        resultado = await redis.set(
            clave,
            propietario,
            {
                nx: true,
                ex: ttl,
            }
        );

        if (resultado !== "OK" && resultado !== null) {
            throw new Error("Respuesta inesperada de Redis");
        }

    } catch {

        const error = new Error(
            "El servicio de reservas no esta disponible temporalmente"
        );

        error.status = 503;

        throw error;
    }

    // La mesa esta siendo procesada por otra solicitud
    if (resultado === null) {

        const error = new Error(
            "La mesa seleccionada esta siendo reservada. Intenta nuevamente"
        );

        error.status = 409;

        throw error;
    }

    return {
        clave,
        propietario,
    };
}

// Liberar el bloqueo solamente si somos propietarios
async function liberarBloqueo(bloqueo) {

    const script = `
        if redis.call("GET", KEYS[1]) == ARGV[1] then
            return redis.call("DEL", KEYS[1])
        else
            return 0
        end
    `;

    return await redis.eval(
        script,
        [bloqueo.clave],
        [bloqueo.propietario]
    );
}

module.exports = {
    adquirirBloqueo,
    liberarBloqueo,
};