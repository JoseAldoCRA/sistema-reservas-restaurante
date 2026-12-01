import { consultarAPI } from "./api";

// Obtener los platillos disponibles
export async function obtenerMenusDisponibles() {
    const respuesta = await consultarAPI("/menus");

    if (!Array.isArray(respuesta.datos)) {
        throw new Error("Respuesta del menu no valida");
    }

    return respuesta.datos;
}