import { NextResponse } from "next/server";

import {
    solicitarAPIProtegida,
    COOKIE_SESION,
} from "@/servicios/sesionServidor";

export const runtime = "nodejs";

function responder(contenido, status) {
    return NextResponse.json(contenido, {
        status,
        headers: {
            "Cache-Control": "no-store",
        },
    });
}

async function gestionarMesa(solicitud, metodo) {
    const origen = solicitud.headers.get("origin");

    if (
        !process.env.FRONTEND_ORIGIN ||
        origen !== process.env.FRONTEND_ORIGIN
    ) {
        return responder({
            mensaje: "Origen no autorizado",
        }, 403);
    }

    let ruta = "/mesas";
    let datos;

    // Validar el identificador
    if (metodo !== "POST") {
        const id = solicitud.nextUrl.searchParams.get("id");

        if (
            !id ||
            !/^[1-9]\d*$/.test(id) ||
            Number(id) > 2147483647
        ) {
            return responder({
                mensaje: "Identificador de mesa invalido",
            }, 400);
        }

        ruta += `/${id}`;
    }

    if (metodo === "PATCH") {
        ruta += "/estado";
    }

    // Recibir solamente los campos permitidos
    if (metodo !== "DELETE") {
        try {
            const cuerpo = await solicitud.json();

            if (
                !cuerpo ||
                typeof cuerpo !== "object" ||
                Array.isArray(cuerpo)
            ) {
                throw new Error("Datos invalidos");
            }

            if (metodo === "PATCH") {
                datos = {
                    activa: cuerpo.activa,
                };
            } else {
                datos = {
                    numero: cuerpo.numero,
                    capacidad: cuerpo.capacidad,
                };

                if (metodo === "POST") {
                    datos.activa = cuerpo.activa;
                }
            }

        } catch {
            return responder({
                mensaje: "Los datos de la mesa son invalidos",
            }, 400);
        }
    }

    try {
        const resultado = await solicitarAPIProtegida(
            ruta,
            {
                metodo,
                datos,
            }
        );

        if (resultado.estado >= 500) {
            return responder({
                mensaje: "No fue posible verificar la operacion",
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
            mensaje: "No fue posible verificar la operacion",
        }, 503);
    }
}

export async function POST(solicitud) {
    return gestionarMesa(solicitud, "POST");
}

export async function PUT(solicitud) {
    return gestionarMesa(solicitud, "PUT");
}

export async function PATCH(solicitud) {
    return gestionarMesa(solicitud, "PATCH");
}

export async function DELETE(solicitud) {
    return gestionarMesa(solicitud, "DELETE");
}