"use client";

import {
    Search,
    Filter,
    RotateCcw,
} from "lucide-react";

import CampoFormulario from "./formularios/CampoFormulario";
import SelectorFecha from "./formularios/SelectorFecha";
import SelectorEstadoReserva from "./formularios/SelectorEstadoReserva";

import {
    formatearFecha,
} from "../validaciones/validacionesDisponibilidad";

export default function FiltrosReservas({
    busqueda,
    fecha,
    estado,
    cambiarBusqueda,
    cambiarFecha,
    cambiarEstado,
    limpiarFiltros,
}) {

    // Convertir la fecha del filtro al formato del calendario
    const fechaSeleccionada = fecha
        ? new Date(`${fecha}T00:00:00`)
        : undefined;

    // Actualizar el filtro sin desplazamientos de zona horaria
    function seleccionarFecha(nuevaFecha) {

        cambiarFecha(
            nuevaFecha
                ? formatearFecha(nuevaFecha)
                : ""
        );

    }

    return (
        <section className="rounded-2xl border
                            border-[#E5DED5] bg-white
                            p-5 shadow-sm">

            <h2 className="mb-5 flex items-center gap-2
                           text-lg font-semibold text-primary">

                <Filter
                    size={20}
                    aria-hidden="true"
                />

                Filtros de búsqueda

            </h2>

            <div className="grid grid-cols-1
                            items-start gap-4
                            lg:grid-cols-2 xl:grid-cols-4">

                {/* Buscar por cliente, mesa o folio */}
                <div className="min-w-0 lg:col-span-2">

                    <CampoFormulario
                        id="busqueda-reserva"
                        etiqueta="Buscar reservación"
                    >

                        <div className="flex h-9 items-center gap-3">

                            <Search
                                size={21}
                                strokeWidth={1.5}
                                className="shrink-0 text-primary"
                                aria-hidden="true"
                            />

                            <input
                                id="busqueda-reserva"
                                type="search"
                                value={busqueda}
                                onChange={(evento) =>
                                    cambiarBusqueda(evento.target.value)
                                }
                                placeholder="Cliente, mesa o folio..."
                                className="h-full min-w-0 w-full
                                           rounded bg-transparent
                                           text-sm text-foreground
                                           outline-none
                                           placeholder:text-muted/70"
                            />

                        </div>

                    </CampoFormulario>

                </div>

                {/* Calendario personalizado */}
                <div className="min-w-0">

                    <SelectorFecha
                        id="fecha-reserva"
                        fecha={fechaSeleccionada}
                        alCambiar={seleccionarFecha}
                        permitirFechasPasadas
                        permitirLimpiar
                        textoVacio="Todas las fechas"
                        textoAyuda="Selecciona la fecha de la reserva."
                    />

                </div>

                {/* Selector personalizado de estados */}
                <div className="min-w-0">

                    <SelectorEstadoReserva
                        estado={estado}
                        alCambiar={cambiarEstado}
                    />

                </div>

            </div>

            {/* Restablecer filtros */}
            <div className="mt-5 flex justify-end">

                <button
                    type="button"
                    onClick={limpiarFiltros}
                    className="inline-flex items-center gap-2
                               rounded-lg border border-border
                               px-4 py-2.5 text-sm text-primary
                               transition-colors hover:bg-background
                               focus-visible:outline-2
                               focus-visible:outline-offset-2
                               focus-visible:outline-primary"
                >

                    <RotateCcw
                        size={17}
                        aria-hidden="true"
                    />

                    Limpiar filtros

                </button>

            </div>

        </section>
    );

}