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

// Cancelar una reservacion
export async function PATCH(solicitud, { params }) {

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

    const { id } = await params;

    // Validar el identificador
    if (
        !/^[1-9]\d*$/.test(id) ||
        !Number.isSafeInteger(Number(id)) ||
        Number(id) > 2147483647
    ) {
        return responder({
            mensaje: "Identificador de reserva invalido",
        }, 400);
    }

    try {

        const resultado = await solicitarAPIProtegida(
            `/reservas/${id}/cancelar`,
            { metodo: "PATCH" }
        );

        if (!resultado.correcto) {

            const respuesta = responder({
                mensaje: resultado.estado >= 500
                    ? "No fue posible verificar la cancelacion"
                    : resultado.contenido.mensaje ||
                        "No fue posible cancelar la reserva",
            }, resultado.estado);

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
        }

        return responder(resultado.contenido);

    } catch {

        return responder({
            mensaje: "No fue posible verificar la cancelacion",
        }, 503);

    }
}