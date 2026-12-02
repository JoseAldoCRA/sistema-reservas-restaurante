import { NextResponse } from "next/server";
import { COOKIE_SESION } from "@/servicios/sesionServidor";

export const runtime = "nodejs";

function responder(contenido, status = 200) {
    return NextResponse.json(contenido, {
        status,
        headers: {
            "Cache-Control": "no-store",
        },
    });
}

export async function POST(solicitud) {

    if (
        !process.env.FRONTEND_ORIGIN ||
        solicitud.headers.get("origin") !==
            process.env.FRONTEND_ORIGIN
    ) {
        return responder({
            mensaje: "Origen no autorizado",
        }, 403);
    }

    const token = solicitud.cookies
        .get(COOKIE_SESION)?.value;

    if (!token) {
        return responder({
            mensaje: "Debes iniciar sesion",
        }, 401);
    }

    if (
        !solicitud.body ||
        solicitud.headers.get("content-type") !==
            "application/octet-stream"
    ) {
        return responder({
            mensaje: "Archivo invalido",
        }, 400);
    }

    const longitud = Number(
        solicitud.headers.get("content-length")
    );

    if (longitud > 5 * 1024 * 1024) {
        return responder({
            mensaje: "La imagen supera los 5 MB",
        }, 413);
    }

    try {

        const respuesta = await fetch(
            `${process.env.API_URL}/menus/imagen`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/octet-stream",
                    Accept: "application/json",
                },
                body: solicitud.body,
                duplex: "half",
                cache: "no-store",
                redirect: "error",
                signal: AbortSignal.timeout(30000),
            }
        );

        const resultado = await respuesta.json();

        const salida = responder(
            resultado,
            respuesta.status
        );

        if (respuesta.status === 401) {
            salida.cookies.set(COOKIE_SESION, "", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/",
                maxAge: 0,
            });
        }

        return salida;

    } catch {

        return responder({
            mensaje: "No fue posible verificar la carga de la imagen",
        }, 503);

    }
}