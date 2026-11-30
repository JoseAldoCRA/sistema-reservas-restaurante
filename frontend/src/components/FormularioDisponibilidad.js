"use client";

import { useState } from "react";
import { Info } from "lucide-react";

import SelectorFecha from "./formularios/SelectorFecha";
import SelectorHorario from "./formularios/SelectorHorario";
import SelectorPersonas from "./formularios/SelectorPersonas";

import {
    formatearFecha,
    validarDisponibilidad,
} from "../validaciones/validacionesDisponibilidad";

export default function FormularioDisponibilidad() {
    const [fecha, setFecha] = useState(undefined);
    const [hora, setHora] = useState("");
    const [personas, setPersonas] = useState("4");

    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState("");

    // Limpiar errores al modificar los campos
    function limpiarErrores(...campos) {
        setErrores((anteriores) => {
            const nuevosErrores = { ...anteriores };

            campos.forEach((campo) => {
                delete nuevosErrores[campo];
            });

            return nuevosErrores;
        });

        setMensaje("");
    }

    // Actualizar fecha
    function cambiarFecha(nuevaFecha) {
        setFecha(nuevaFecha);
        setHora("");

        limpiarErrores("fecha", "hora");
    }

    // Actualizar horario
    function cambiarHora(nuevaHora) {
        setHora(nuevaHora);
        limpiarErrores("hora");
    }

    // Actualizar número de personas
    function cambiarPersonas(nuevaCantidad) {
        setPersonas(nuevaCantidad);
        limpiarErrores("personas");
    }

    // Validar y preparar la consulta
    function consultarDisponibilidad(evento) {
        evento.preventDefault();
        setMensaje("");

        const nuevosErrores = validarDisponibilidad(
            fecha,
            hora,
            personas
        );

        setErrores(nuevosErrores);

        if (Object.keys(nuevosErrores).length > 0) {
            return;
        }

        const datos = {
            fecha: formatearFecha(fecha),
            hora_inicio: hora,
            numero_personas: Number(personas),
        };

        // Conexión con la API pendiente
        console.log("Consulta de disponibilidad:", datos);

        setMensaje(
            "La conexión con el servicio de disponibilidad está pendiente."
        );
    }

    return (
        <form
            noValidate
            onSubmit={consultarDisponibilidad}
            className="mt-8 text-left"
        >
            {/* Campos del formulario */}
            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
                <SelectorFecha
                    fecha={fecha}
                    error={errores.fecha}
                    alCambiar={cambiarFecha}
                />

                <SelectorHorario
                    fecha={fecha}
                    hora={hora}
                    error={errores.hora}
                    alCambiar={cambiarHora}
                />

                <SelectorPersonas
                    personas={personas}
                    error={errores.personas}
                    alCambiar={cambiarPersonas}
                />
            </div>

            {/* Botón de consulta */}
            <button
                type="submit"
                className="mt-5 w-full rounded-xl bg-primary
                    px-6 py-4 font-bold text-white
                    transition-all duration-200
                    hover:bg-secondary hover:shadow-md
                    active:scale-[0.99]
                    focus-visible:outline-2
                    focus-visible:outline-offset-4
                    focus-visible:outline-primary"
            >
                Consultar disponibilidad
            </button>

            {/* Mensaje informativo */}
            {mensaje && (
                <div
                    role="status"
                    className="mt-5 flex items-center gap-3 rounded-xl
                        border border-border bg-surface p-4"
                >
                    <Info
                        size={22}
                        strokeWidth={1.7}
                        className="shrink-0 text-primary"
                        aria-hidden="true"
                    />

                    <div>
                        <p className="font-bold text-primary">
                            Datos correctos
                        </p>

                        <p className="mt-1 text-sm text-muted">
                            {mensaje}
                        </p>
                    </div>
                </div>
            )}
        </form>
    );
}
