const URL_API = process.env.API_URL;

// Realizar consultas al backend desde Next.js
export async function consultarAPI(endpoint) {
    if (!URL_API) {
        throw new Error("La direccion de la API no esta configurada");
    }

    const respuesta = await fetch(`${URL_API}${endpoint}`, {
        method: "GET",
        headers: {
            Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
    });

    if (!respuesta.ok) {
        throw new Error(`Error de la API: ${respuesta.status}`);
    }

    return respuesta.json();
}