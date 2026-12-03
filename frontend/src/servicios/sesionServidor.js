import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";

// Nombre de la cookie de autenticacion
export const COOKIE_SESION = "sesion_restaurante";

// Realizar solicitudes al backend de autenticacion
export async function solicitarAutenticacion(
    accion,
    { metodo = "GET", datos, token } = {}
) {
    const encabezados = {
        Accept: "application/json",
    };

    if (datos !== undefined) {
        encabezados["Content-Type"] = "application/json";
    }

    if (token) {
        encabezados.Authorization = `Bearer ${token}`;
    }

    const respuesta = await fetch(
        `${process.env.API_URL}/auth/${accion}`,
        {
            method: metodo,
            headers: encabezados,
            body: datos !== undefined
                ? JSON.stringify(datos)
                : undefined,
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(10000),
        }
    );

    return {
        estado: respuesta.status,
        correcto: respuesta.ok,
        contenido: await respuesta.json(),
    };
}

// Obtener y verificar la sesion una vez por solicitud
export const obtenerSesion = cache(async function obtenerSesion() {

    const almacen = await cookies();

    const token = almacen.get(COOKIE_SESION)?.value;

    if (!token) {
        return null;
    }

    const resultado = await solicitarAutenticacion(
        "perfil",
        { token }
    );

    if ([401, 403].includes(resultado.estado)) {
        return null;
    }

    if (!resultado.correcto) {
        throw new Error(
            "No fue posible verificar la sesión"
        );
    }

    return resultado.contenido.datos;
});

// Realizar solicitudes autenticadas al backend
export async function solicitarAPIProtegida(
    ruta,
    { metodo = "GET", datos } = {}
) {
    const almacen = await cookies();

    const token = almacen.get(COOKIE_SESION)?.value;

    if (!token) {
        return {
            estado: 401,
            correcto: false,
            contenido: {
                mensaje: "Debes iniciar sesion",
            },
        };
    }

    const encabezados = {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
    };

    if (datos !== undefined) {
        encabezados["Content-Type"] = "application/json";
    }

    const respuesta = await fetch(
        `${process.env.API_URL}${ruta}`,
        {
            method: metodo,
            headers: encabezados,
            body: datos !== undefined
                ? JSON.stringify(datos)
                : undefined,
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(20000),
        }
    );

    return {
        estado: respuesta.status,
        correcto: respuesta.ok,
        contenido: await respuesta.json(),
    };
}