"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
    Armchair,
    CalendarDays,
    Clock,
    Users,
    ClipboardList,
    CircleCheck,
    AlertCircle,
    LoaderCircle,
    XCircle,
} from "lucide-react";

// Formatear las fechas de las reservas
function formatearFecha(fecha) {

    return new Intl.DateTimeFormat("es-MX", {
        dateStyle: "long",
        timeZone: "UTC",
    }).format(new Date(`${fecha}T00:00:00Z`));
}

// Obtener el horario actual del restaurante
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

// Mostrar los datos de una reserva
function DatoReserva({ icono: Icono, valor }) {

    return (
        <div className="flex items-center gap-3
                        text-sm text-[#796D5E]">

            <Icono size={19} className="shrink-0" />

            <span>{valor}</span>

        </div>
    );
}

export default function ListaMisReservas({
    reservas = [],
    ahoraInicial,
}) {

    const router = useRouter();

    const [canceladas, setCanceladas] = useState([]);
    const [seleccionada, setSeleccionada] = useState(null);
    const [cancelando, setCancelando] = useState(null);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState(false);

    const procesando = useRef(false);

    const reservasActivas = reservas.filter(
        (reserva) => !canceladas.includes(reserva.id)
    );

    // Cancelar la reserva seleccionada
    async function cancelarReserva(reserva) {

        if (procesando.current) return;

        // Verificar nuevamente el horario
        if (
            `${reserva.fecha}T${reserva.hora_inicio}` <=
            obtenerAhora()
        ) {
            setError(true);
            setMensaje(
                "El horario de esta reservación ya comenzó."
            );
            setSeleccionada(null);
            router.refresh();
            return;
        }

        procesando.current = true;

        setCancelando(reserva.id);
        setMensaje("");
        setError(false);

        try {

            const respuesta = await fetch(
                `/api/reservas/${reserva.id}/cancelar`,
                {
                    method: "PATCH",
                    cache: "no-store",
                }
            );

            const resultado = await respuesta.json();

            if (respuesta.status === 401) {

                window.location.assign("/iniciar-sesion");

                return;
            }

            if (respuesta.status >= 500) {
                throw new Error("Resultado incierto");
            }

            if (!respuesta.ok) {

                setError(true);
                setMensaje(
                    resultado.mensaje ||
                    "No fue posible cancelar la reserva."
                );

                router.refresh();

                return;
            }

            if (resultado.datos?.estado !== "cancelada") {
                throw new Error("Respuesta inesperada");
            }

            // Retirar la reserva cancelada de la lista
            setCanceladas((anteriores) => [
                ...anteriores,
                reserva.id,
            ]);

            setMensaje(
                `La reservación #${reserva.id} fue cancelada correctamente.`
            );

            router.refresh();

        } catch {

            setError(true);

            setMensaje(
                "No fue posible comprobar la cancelación. " +
                "Revisa tus reservas antes de intentarlo nuevamente."
            );

            router.refresh();

        } finally {

            procesando.current = false;

            setCancelando(null);
            setSeleccionada(null);

        }
    }

    return (
        <section>

            {/* Mensajes de la operacion */}
            {mensaje && (

                <div
                    role={error ? "alert" : "status"}
                    className={`mb-6 flex items-center
                                gap-3 rounded-lg p-4 text-sm ${
                        error
                            ? "bg-red-50 text-red-700"
                            : "bg-green-50 text-green-800"
                    }`}
                >

                    {error
                        ? <AlertCircle size={20} />
                        : <CircleCheck size={20} />}

                    {mensaje}

                </div>

            )}

            {reservasActivas.length === 0 ? (

                <div className="rounded-2xl border
                                border-[#E1DFDB] bg-white
                                p-10 text-center">

                    <ClipboardList
                        size={45}
                        className="mx-auto mb-4 text-[#796D5E]"
                    />

                    <h2 className="font-serif text-xl
                                   font-semibold text-[#5C442F]">

                        No tienes reservas activas

                    </h2>

                    <p className="mt-3 text-sm text-[#796D5E]">

                        Reserva una mesa y disfruta
                        tu próxima experiencia.

                    </p>

                    <Link
                        href="/disponibilidad"
                        className="mt-6 inline-block rounded-lg
                                   bg-[#5C442F] px-5 py-3
                                   text-sm text-white
                                   hover:bg-[#634C37]"
                    >

                        Realizar una reserva

                    </Link>

                </div>

            ) : (

                <div className="grid gap-5 md:grid-cols-2
                                lg:grid-cols-3">

                    {reservasActivas.map((reserva) => {

                        const puedeCancelar =
                            `${reserva.fecha}T${reserva.hora_inicio}` >
                            ahoraInicial;

                        return (

                            <article
                                key={reserva.id}
                                className="rounded-2xl border
                                           border-[#E1DFDB]
                                           bg-white p-6 shadow-sm"
                            >

                                <header className="mb-5 flex
                                                   items-center
                                                   justify-between gap-2">

                                    <h2 className="font-serif text-lg
                                                   font-semibold
                                                   text-[#5C442F]">

                                        Reserva #{reserva.id}

                                    </h2>

                                    <span className="flex items-center
                                                     gap-1 rounded-full
                                                     bg-green-50 px-3 py-1
                                                     text-xs text-green-700">

                                        <CircleCheck size={14} />
                                        Confirmada

                                    </span>

                                </header>

                                <div className="space-y-4">

                                    <DatoReserva
                                        icono={Armchair}
                                        valor={`Mesa ${reserva.mesa.numero}`}
                                    />

                                    <DatoReserva
                                        icono={CalendarDays}
                                        valor={formatearFecha(reserva.fecha)}
                                    />

                                    <DatoReserva
                                        icono={Clock}
                                        valor={
                                            `${reserva.hora_inicio.slice(0, 5)}` +
                                            ` - ${reserva.hora_fin.slice(0, 5)}`
                                        }
                                    />

                                    <DatoReserva
                                        icono={Users}
                                        valor={
                                            `${reserva.numero_personas} personas`
                                        }
                                    />

                                </div>

                                <div className="mt-6 border-t
                                                border-[#E1DFDB] pt-5">

                                    {!puedeCancelar ? (

                                        <p className="text-sm
                                                      text-[#796D5E]">

                                            El horario de la reserva
                                            ya ha comenzado.

                                        </p>

                                    ) : seleccionada === reserva.id ? (

                                        <div className="space-y-3">

                                            <p className="text-sm
                                                          text-[#796D5E]">

                                                ¿Confirmas la cancelación?
                                                La mesa quedará disponible
                                                para otros clientes.

                                            </p>

                                            <button
                                                type="button"
                                                disabled={cancelando !== null}
                                                onClick={() =>
                                                    cancelarReserva(reserva)
                                                }
                                                className="flex w-full
                                                           items-center
                                                           justify-center gap-2
                                                           rounded-lg bg-red-700
                                                           px-4 py-3 text-sm
                                                           text-white
                                                           hover:bg-red-800
                                                           disabled:opacity-50"
                                            >

                                                {cancelando === reserva.id && (

                                                    <LoaderCircle
                                                        size={17}
                                                        className="animate-spin"
                                                    />

                                                )}

                                                {cancelando === reserva.id
                                                    ? "Cancelando..."
                                                    : "Sí, cancelar reserva"}

                                            </button>

                                            <button
                                                type="button"
                                                disabled={cancelando !== null}
                                                onClick={() =>
                                                    setSeleccionada(null)
                                                }
                                                className="w-full rounded-lg
                                                           border border-[#E1DFDB]
                                                           px-4 py-3 text-sm
                                                           text-[#5C442F]
                                                           hover:bg-[#F9F7F3]"
                                            >

                                                Conservar reserva

                                            </button>

                                        </div>

                                    ) : (

                                        <button
                                            type="button"
                                            disabled={cancelando !== null}
                                            onClick={() => {
                                                setSeleccionada(reserva.id);
                                                setMensaje("");
                                            }}
                                            className="flex w-full
                                                       items-center
                                                       justify-center gap-2
                                                       rounded-lg border
                                                       border-red-200
                                                       px-4 py-3 text-sm
                                                       text-red-700
                                                       hover:bg-red-50
                                                       disabled:opacity-50"
                                        >

                                            <XCircle size={18} />

                                            Cancelar reserva

                                        </button>

                                    )}

                                </div>

                            </article>

                        );
                    })}

                </div>

            )}

        </section>
    );
}