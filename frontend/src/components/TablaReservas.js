"use client";

import {
    ClipboardList,
    SearchX,
    Eye,
} from "lucide-react";

// Formatear fecha sin desplazamientos de zona horaria
function formatearFecha(fecha) {

    return new Intl.DateTimeFormat("es-MX", {
        dateStyle: "medium",
        timeZone: "UTC",
    }).format(new Date(`${fecha}T00:00:00Z`));

}

// Mostrar visualmente el estado de una reserva
export function EstadoReserva({ estado }) {

    const estilos = {
        confirmada: "bg-green-50 text-green-700",
        finalizada: "bg-blue-50 text-blue-700",
        cancelada: "bg-red-50 text-red-700",
    };

    return (
        <span className={`inline-flex rounded-full
                          px-3 py-1 text-xs font-medium
                          capitalize ${
                              estilos[estado] ||
                              "bg-gray-100 text-gray-700"
                          }`}>
            {estado}
        </span>
    );

}

// Tabla administrativa de reservas
export default function TablaReservas({
    reservas = [],
    totalReservas,
    reservaSeleccionada,
    seleccionarReserva,
}) {

    const encabezados = [
        "Folio",
        "Cliente",
        "Mesa",
        "Fecha",
        "Horario",
        "Personas",
        "Estado",
        "Detalle",
    ];

    return (
        <section className="overflow-hidden rounded-2xl
                            border border-[#E5DED5]
                            bg-white shadow-sm">

            <header className="border-b border-[#E5DED5]
                               px-5 py-5">

                <h2 className="text-lg font-semibold
                               text-[#5C442F]">
                    Reservaciones registradas
                </h2>

                <p
                    aria-live="polite"
                    className="mt-1 text-sm text-[#796D5E]"
                >
                    Mostrando {reservas.length} de {totalReservas}
                    {" "}reservaciones
                </p>

            </header>

            {reservas.length === 0 ? (

                <div className="p-12 text-center">

                    {totalReservas === 0 ? (

                        <ClipboardList
                            size={44}
                            className="mx-auto mb-4 text-[#947456]"
                        />

                    ) : (

                        <SearchX
                            size={44}
                            className="mx-auto mb-4 text-[#947456]"
                        />

                    )}

                    <h3 className="text-lg font-medium
                                   text-[#5C442F]">

                        {totalReservas === 0
                            ? "No hay reservaciones registradas"
                            : "No se encontraron resultados"}

                    </h3>

                    <p className="mt-2 text-sm text-[#796D5E]">

                        {totalReservas === 0
                            ? "Las reservaciones aparecerán aquí."
                            : "Intenta modificar los filtros de búsqueda."}

                    </p>

                </div>

            ) : (

                <div
                    role="region"
                    aria-label="Tabla de reservaciones"
                    tabIndex={0}
                    className="overflow-x-auto"
                >

                    <table className="w-full min-w-[950px]
                                      text-left text-sm">

                        <thead className="bg-[#F9F7F3]
                                          text-[#5C442F]">

                            <tr>

                                {encabezados.map((titulo) => (

                                    <th
                                        key={titulo}
                                        scope="col"
                                        className="whitespace-nowrap
                                                   px-5 py-4 font-semibold"
                                    >
                                        {titulo}
                                    </th>

                                ))}

                            </tr>

                        </thead>

                        <tbody className="divide-y
                                          divide-[#E5DED5]">

                            {reservas.map((reserva) => (

                                <tr
                                    key={reserva.id}
                                    className="text-[#5C442F]
                                               hover:bg-[#F9F7F3]"
                                >

                                    <td className="px-5 py-4 font-medium">
                                        #{reserva.id}
                                    </td>

                                    <td className="px-5 py-4">
                                        {reserva.usuario?.nombre || "—"}
                                    </td>

                                    <td className="whitespace-nowrap px-5 py-4">
                                        Mesa {reserva.mesa?.numero ?? "—"}
                                    </td>

                                    <td className="whitespace-nowrap px-5 py-4">
                                        {formatearFecha(reserva.fecha)}
                                    </td>

                                    <td className="whitespace-nowrap px-5 py-4">
                                        {reserva.hora_inicio.slice(0, 5)}
                                        {" - "}
                                        {reserva.hora_fin.slice(0, 5)}
                                    </td>

                                    <td className="px-5 py-4">
                                        {reserva.numero_personas}
                                    </td>

                                    <td className="px-5 py-4">
                                        <EstadoReserva
                                            estado={reserva.estado}
                                        />
                                    </td>

                                    <td className="px-5 py-4">

                                        <button
                                            type="button"
                                            aria-label={`Ver detalle de reserva ${reserva.id}`}
                                            aria-expanded={
                                                reservaSeleccionada === reserva.id
                                            }
                                            onClick={() =>
                                                seleccionarReserva(reserva.id)
                                            }
                                            className="inline-flex items-center
                                                       gap-2 rounded-lg border
                                                       border-[#E5DED5] px-3 py-2
                                                       hover:bg-[#F9F7F3]"
                                        >
                                            <Eye size={17} />
                                            Ver
                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </section>
    );

}