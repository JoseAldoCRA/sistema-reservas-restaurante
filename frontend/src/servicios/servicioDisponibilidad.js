const URL_API = process.env.NEXT_PUBLIC_API_URL;

// Consultar las mesas disponibles
export async function consultarDisponibilidad(datos) {

    if (!URL_API) {
        throw new Error("La direccion de la API no esta configurada");
    }

    // Construir los parametros de la solicitud
    const parametros = new URLSearchParams({
        fecha: datos.fecha,
        hora_inicio: datos.hora_inicio,
        numero_personas: String(datos.numero_personas),
    });

    // Enviar la solicitud al backend
    const respuesta = await fetch(
        `${URL_API}/disponibilidad?${parametros.toString()}`,
        {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
            cache: "no-store",
            signal: AbortSignal.timeout(10000),
        }
    );

    const resultado = await respuesta.json();

    // Controlar los errores del backend
    if (!respuesta.ok) {
        throw new Error(
            resultado.mensaje || "Error al consultar disponibilidad"
        );
    }

    // Comprobar que recibimos una lista de mesas
    if (!Array.isArray(resultado.datos)) {
        throw new Error("Respuesta de disponibilidad no valida");
    }

    return resultado.datos;
}