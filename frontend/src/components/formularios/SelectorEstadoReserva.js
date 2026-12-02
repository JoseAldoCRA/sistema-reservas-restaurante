"use client";

import {
    Listbox,
    ListboxButton,
    ListboxOptions,
    ListboxOption,
} from "@headlessui/react";

import {
    ClipboardList,
    CalendarCheck,
    CircleCheck,
    CalendarX,
    ChevronDown,
    Check,
} from "lucide-react";

import CampoFormulario from "./CampoFormulario";

// Estados disponibles para filtrar reservaciones
const opcionesEstado = [
    {
        valor: "todos",
        etiqueta: "Todos los estados",
        icono: ClipboardList,
    },
    {
        valor: "confirmada",
        etiqueta: "Confirmadas",
        icono: CalendarCheck,
    },
    {
        valor: "finalizada",
        etiqueta: "Finalizadas",
        icono: CircleCheck,
    },
    {
        valor: "cancelada",
        etiqueta: "Canceladas",
        icono: CalendarX,
    },
];

export default function SelectorEstadoReserva({
    estado = "todos",
    alCambiar,
}) {

    const opcionSeleccionada = opcionesEstado.find(
        (opcion) => opcion.valor === estado
    ) || opcionesEstado[0];

    const IconoSeleccionado = opcionSeleccionada.icono;

    return (
        <CampoFormulario
            id="estado-reserva"
            etiqueta="Estado"
        >

            <Listbox
                value={estado}
                onChange={alCambiar}
            >

                {({ open }) => (
                    <>

                        <ListboxButton
                            id="estado-reserva"
                            type="button"
                            className="flex h-9 w-full items-center
                                       gap-3 rounded text-left text-sm
                                       text-foreground outline-none"
                        >

                            <IconoSeleccionado
                                size={21}
                                strokeWidth={1.5}
                                className="shrink-0 text-primary"
                                aria-hidden="true"
                            />

                            <span className="flex-1">
                                {opcionSeleccionada.etiqueta}
                            </span>

                            <ChevronDown
                                size={18}
                                className={`shrink-0 text-primary
                                    transition-transform ${
                                        open ? "rotate-180" : ""
                                    }`}
                                aria-hidden="true"
                            />

                        </ListboxButton>

                        <ListboxOptions
                            anchor={{
                                to: "bottom start",
                                gap: 12,
                                padding: 12,
                            }}
                            className="selector-horarios z-50
                                       max-h-[240px]
                                       w-[var(--button-width)]
                                       overflow-y-auto rounded-xl
                                       border border-border
                                       bg-surface p-2 shadow-xl
                                       outline-none"
                        >

                            {opcionesEstado.map((opcion) => {

                                const Icono = opcion.icono;

                                return (

                                    <ListboxOption
                                        key={opcion.valor}
                                        value={opcion.valor}
                                        className="group flex cursor-pointer
                                                   items-center gap-3
                                                   rounded-lg px-4 py-2.5
                                                   text-sm text-primary
                                                   transition-colors
                                                   data-focus:bg-background
                                                   data-selected:bg-primary
                                                   data-selected:text-white
                                                   data-selected:data-focus:bg-secondary"
                                    >

                                        <Icono
                                            size={18}
                                            strokeWidth={1.5}
                                            className="shrink-0"
                                            aria-hidden="true"
                                        />

                                        <span className="flex-1">
                                            {opcion.etiqueta}
                                        </span>

                                        <Check
                                            size={17}
                                            strokeWidth={2}
                                            className="invisible
                                                       shrink-0
                                                       group-data-selected:visible"
                                            aria-hidden="true"
                                        />

                                    </ListboxOption>

                                );

                            })}

                        </ListboxOptions>

                    </>
                )}

            </Listbox>

        </CampoFormulario>
    );

}