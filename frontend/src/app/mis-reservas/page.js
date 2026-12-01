import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarPlus } from "lucide-react";

import BarraNavegacion from "@/components/BarraNavegacion";
import ListaMisReservas from "@/components/ListaMisReservas";

import {
    obtenerSesion,
    solicitarAPIProtegida,
} from "@/servicios/sesionServidor";

export const metadata = {
    title: "Mis reservas",
};

function obtenerAhora() {

    const partes = new Intl.DateTimeFormat("es-MX", {
        timeZone: "America/Mexico_City",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
    }).formatToParts(new Date());

    const valores = Object.fromEntries(
        partes.map(({ type, value }) => [type, value])
    );

    return `${valores.year}-${valores.month}-${valores.day}` +
        `T${valores.hour}:${valores.minute}:${valores.second}`;
}

export default async function MisReservas() {

    let usuario;
    let error = "";
    let reservas = [];
    let estadoConsulta = 200;

    try {

        usuario = await obtenerSesion();

    } catch {

        error = "No fue posible verificar tu sesión.";

    }

    // Verificar la autenticacion y el rol
    if (!error && !usuario) {
        redirect("/iniciar-sesion");
    }

    if (!error && usuario.rol !== "cliente") {
        redirect("/administracion");
    }

    if (!error) {

        try {

            const resultado = await solicitarAPIProtegida(
                "/reservas/mis-reservas"
            );

            estadoConsulta = resultado.estado;

            if (
                !resultado.correcto ||
                !Array.isArray(resultado.contenido.datos)
            ) {
                throw new Error("Consulta no disponible");
            }

            reservas = resultado.contenido.datos;

        } catch {

            error =
                "No fue posible consultar tus reservaciones. " +
                "Intenta nuevamente en unos momentos.";

        }
    }

    if (estadoConsulta === 401) {
        redirect("/iniciar-sesion");
    }

    return (
        <>
            <BarraNavegacion />

            <main className="min-h-[80vh] bg-[#F9F7F3]
                             px-5 py-10 lg:px-8">

                <div className="mx-auto max-w-7xl">

                    <Link
                        href="/cliente"
                        className="mb-6 inline-flex
                                   items-center gap-2 text-sm
                                   text-[#5C442F] hover:underline"
                    >

                        <ArrowLeft size={17} />

                        Regresar a mi cuenta

                    </Link>

                    <header className="mb-8 flex flex-wrap
                                       items-center
                                       justify-between gap-4">

                        <div>

                            <h1 className="font-serif text-3xl
                                           font-semibold text-[#5C442F]">

                                Mis reservas

                            </h1>

                            <p className="mt-2 text-[#796D5E]">

                                Consulta y administra
                                tus próximas reservaciones.

                            </p>

                        </div>

                        <Link
                            href="/disponibilidad"
                            className="flex items-center
                                       gap-2 rounded-lg
                                       bg-[#5C442F] px-5 py-3
                                       text-sm text-white
                                       hover:bg-[#634C37]"
                        >

                            <CalendarPlus size={19} />

                            Nueva reserva

                        </Link>

                    </header>

                    {error ? (

                        <div
                            role="alert"
                            className="rounded-lg bg-red-50
                                       p-5 text-sm text-red-700"
                        >

                            {error}

                        </div>

                    ) : (

                        <ListaMisReservas
                            reservas={reservas}
                            ahoraInicial={obtenerAhora()}
                        />

                    )}

                </div>

            </main>
        </>
    );
}