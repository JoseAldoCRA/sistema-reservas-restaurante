import { NextResponse } from "next/server";

import {
    COOKIE_SESION,
} from "@/servicios/sesionServidor";

export const runtime = "nodejs";

// Generar respuestas sin almacenamiento en cache
function responder(contenido, estado = 200) {

    return NextResponse.json(contenido, {
        status: estado,
        headers: {
            "Cache-Control": "no-store",
        },
    });
}

// Crear una reservacion
export async function POST(solicitud) {

    // Verificar el origen de la solicitud
    if (
        !process.env.FRONTEND_ORIGIN ||
        solicitud.headers.get("origin") !==
            process.env.FRONTEND_ORIGIN
    ) {
        return responder({
            mensaje: "Origen de solicitud no autorizado",
        }, 403);
    }

    // Recuperar el JWT de la cookie protegida
    const token = solicitud.cookies
        .get(COOKIE_SESION)?.value;

    if (!token) {
        return responder({
            mensaje: "Debes iniciar sesion",
        }, 401);
    }

    let datos;

    try {

        datos = await solicitud.json();

    } catch {

        return responder({
            mensaje: "Datos de reserva invalidos",
        }, 400);

    }

    if (
        !datos ||
        typeof datos !== "object" ||
        Array.isArray(datos)
    ) {
        return responder({
            mensaje: "Datos de reserva invalidos",
        }, 400);
    }

    // Enviar exclusivamente los campos permitidos
    const reserva = {
        mesa_id: datos.mesa_id,
        fecha: datos.fecha,
        hora_inicio: datos.hora_inicio,
        numero_personas: datos.numero_personas,
    };

    try {

        const respuesta = await fetch(
            `${process.env.API_URL}/reservas`,
            {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(reserva),
                cache: "no-store",
                redirect: "error",
                signal: AbortSignal.timeout(20000),
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {

            if (respuesta.status >= 500) {
                return responder({
                    mensaje: "No fue posible verificar el resultado de la reserva",
                }, 503);
            }

            const error = responder({
                mensaje: resultado.mensaje ||
                    "No fue posible realizar la reserva",
            }, respuesta.status);

            if (respuesta.status === 401) {

                error.cookies.set(COOKIE_SESION, "", {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "lax",
                    path: "/",
                    maxAge: 0,
                });

            }

            return error;
        }

        if (
            respuesta.status !== 201 ||
            !resultado.datos?.id
        ) {
            throw new Error("Respuesta inesperada");
        }

        return responder(resultado, 201);

    } catch {

        return responder({
            mensaje: "No fue posible verificar el resultado de la reserva",
        }, 503);

    }
}