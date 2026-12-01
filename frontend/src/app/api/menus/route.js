import { NextResponse } from "next/server";

import {
    solicitarAPIProtegida,
    COOKIE_SESION,
} from "@/servicios/sesionServidor";

export const runtime = "nodejs";

function responder(contenido, estado = 200) {

    return NextResponse.json(contenido, {
        status: estado,
        headers: {
            "Cache-Control": "no-store",
        },
    });
}

// Procesar operaciones administrativas
async function gestionarMenu(solicitud, metodo) {

    // Proteccion contra solicitudes de otros sitios
    if (
        !process.env.FRONTEND_ORIGIN ||
        solicitud.headers.get("origin") !==
            process.env.FRONTEND_ORIGIN
    ) {
        return responder({
            mensaje: "Origen de solicitud no autorizado",
        }, 403);
    }

    const id = solicitud.nextUrl.searchParams.get("id");

    if (metodo !== "POST") {

        if (
            !/^[1-9]\d*$/.test(id || "") ||
            !Number.isSafeInteger(Number(id)) ||
            Number(id) > 2147483647
        ) {
            return responder({
                mensaje: "Identificador de platillo invalido",
            }, 400);
        }
    }

    let ruta = "/menus";
    let datos;

    if (metodo !== "POST") {
        ruta += `/${id}`;
    }

    if (metodo === "PATCH") {
        ruta += "/disponibilidad";
    }

    if (metodo !== "DELETE") {

        try {

            const contenido = await solicitud.json();

            if (
                !contenido ||
                typeof contenido !== "object" ||
                Array.isArray(contenido)
            ) {
                throw new Error();
            }

            datos = metodo === "PATCH"
                ? {
                    disponible: contenido.disponible,
                }
                : {
                    nombre: contenido.nombre,
                    descripcion: contenido.descripcion,
                    precio: contenido.precio,
                    categoria: contenido.categoria,
                    imagen_url: contenido.imagen_url,
                    disponible: contenido.disponible,
                };

        } catch {

            return responder({
                mensaje: "Los datos del platillo no son validos",
            }, 400);

        }
    }

    try {

        const resultado = await solicitarAPIProtegida(
            ruta,
            { metodo, datos }
        );

        if (resultado.estado >= 500) {
            return responder({
                mensaje: "No fue posible verificar el resultado",
            }, 503);
        }

        const respuesta = responder(
            resultado.contenido,
            resultado.estado
        );

        if (resultado.estado === 401) {

            respuesta.cookies.set(COOKIE_SESION, "", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/",
                maxAge: 0,
            });

        }

        return respuesta;

    } catch {

        return responder({
            mensaje: "No fue posible verificar el resultado",
        }, 503);

    }
}

export async function POST(solicitud) {
    return gestionarMenu(solicitud, "POST");
}

export async function PUT(solicitud) {
    return gestionarMenu(solicitud, "PUT");
}

export async function PATCH(solicitud) {
    return gestionarMenu(solicitud, "PATCH");
}

export async function DELETE(solicitud) {
    return gestionarMenu(solicitud, "DELETE");
}