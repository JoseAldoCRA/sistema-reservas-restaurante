"use client";

import {
    ClipboardList,
    UserRound,
    Armchair,
    CalendarDays,
    Clock,
    Users,
    X,
} from "lucide-react";

import { EstadoReserva } from "./TablaReservas";

export default function DetalleReserva({
    reserva,
    cerrar,
}) {

    const fecha = new Intl.DateTimeFormat("es-MX", {
        dateStyle: "long",
        timeZone: "UTC",
    }).format(new Date(`${reserva.fecha}T00:00:00Z`));

    const campos = [
        {
            icono: UserRound,
            titulo: "Cliente",
            valor: reserva.usuario?.nombre || "—",
        },
        {
            icono: Armchair,
            titulo: "Mesa",
            valor: `Mesa ${reserva.mesa?.numero ?? "—"}`,
        },
        {
            icono: CalendarDays,
            titulo: "Fecha",
            valor: fecha,
        },
        {
            icono: Clock,
            titulo: "Horario",
            valor: `${reserva.hora_inicio.slice(0, 5)} - ${reserva.hora_fin.slice(0, 5)}`,
        },
        {
            icono: Users,
            titulo: "Número de personas",
            valor: reserva.numero_personas,
        },
        {
            icono: Armchair,
            titulo: "Capacidad de la mesa",
            valor: `${reserva.mesa?.capacidad ?? "—"} personas`,
        },
    ];

    return (
        <section
            aria-labelledby="titulo-detalle-reserva"
            className="rounded-2xl border border-[#E5DED5]
                       bg-white p-6 shadow-sm"
        >

            <header className="mb-6 flex items-center
                               justify-between gap-4">

                <div className="flex items-center gap-3">

                    <ClipboardList
                        size={25}
                        className="text-[#947456]"
                    />

                    <h2
                        id="titulo-detalle-reserva"
                        className="text-xl font-semibold
                                   text-[#5C442F]"
                    >
                        Reserva #{reserva.id}
                    </h2>

                </div>

                <button
                    type="button"
                    onClick={cerrar}
                    aria-label="Cerrar detalle"
                    className="rounded-lg p-2
                               text-[#796D5E]
                               hover:bg-[#F9F7F3]"
                >
                    <X size={22} />
                </button>

            </header>

            <div className="mb-6">

                <EstadoReserva estado={reserva.estado} />

            </div>

            <div className="grid gap-5
                            sm:grid-cols-2 lg:grid-cols-3">

                {campos.map((campo) => (

                    <div
                        key={campo.titulo}
                        className="flex items-start gap-3
                                   rounded-xl bg-[#F9F7F3] p-4"
                    >

                        <campo.icono
                            size={21}
                            className="shrink-0 text-[#947456]"
                        />

                        <div>

                            <p className="text-sm text-[#796D5E]">
                                {campo.titulo}
                            </p>

                            <p className="mt-1 font-medium
                                          text-[#5C442F]">
                                {campo.valor}
                            </p>

                        </div>

                    </div>

                ))}

            </div>

        </section>
    );

}