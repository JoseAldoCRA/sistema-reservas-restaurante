import {
    ClipboardList,
    CalendarCheck,
    CircleCheck,
    CalendarX,
} from "lucide-react";

// Mostrar una tarjeta de resumen
function TarjetaIndicador({
    icono: Icono,
    titulo,
    cantidad,
    estiloIcono,
}) {

    return (
        <article className="rounded-2xl border
                            border-[#E5DED5] bg-white
                            p-5 shadow-sm">

            <div className={`mb-4 inline-flex rounded-xl
                             p-3 ${estiloIcono}`}>

                <Icono size={24} />

            </div>

            <p className="text-sm text-[#796D5E]">
                {titulo}
            </p>

            <p className="mt-2 text-3xl font-semibold
                          text-[#5C442F]">
                {cantidad}
            </p>

        </article>
    );

}

// Indicadores generales de reservaciones
export default function IndicadoresReservas({
    reservas = [],
}) {

    const confirmadas = reservas.filter(
        (reserva) => reserva.estado === "confirmada"
    ).length;

    const finalizadas = reservas.filter(
        (reserva) => reserva.estado === "finalizada"
    ).length;

    const canceladas = reservas.filter(
        (reserva) => reserva.estado === "cancelada"
    ).length;

    const indicadores = [
        {
            titulo: "Total de reservas",
            cantidad: reservas.length,
            icono: ClipboardList,
            estiloIcono: "bg-[#F9F7F3] text-[#947456]",
        },
        {
            titulo: "Confirmadas",
            cantidad: confirmadas,
            icono: CalendarCheck,
            estiloIcono: "bg-green-50 text-green-700",
        },
        {
            titulo: "Finalizadas",
            cantidad: finalizadas,
            icono: CircleCheck,
            estiloIcono: "bg-blue-50 text-blue-700",
        },
        {
            titulo: "Canceladas",
            cantidad: canceladas,
            icono: CalendarX,
            estiloIcono: "bg-red-50 text-red-700",
        },
    ];

    return (
        <section
            aria-label="Resumen de reservaciones"
            className="grid grid-cols-1 gap-4
                       sm:grid-cols-2 xl:grid-cols-4"
        >

            {indicadores.map((indicador) => (

                <TarjetaIndicador
                    key={indicador.titulo}
                    {...indicador}
                />

            ))}

        </section>
    );

}