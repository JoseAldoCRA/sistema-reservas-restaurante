"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Info } from "lucide-react";

import SelectorFecha from "./formularios/SelectorFecha";
import SelectorHorario from "./formularios/SelectorHorario";
import SelectorPersonas from "./formularios/SelectorPersonas";
import ListaMesasDisponibles from "./ListaMesasDisponibles";

import { consultarDisponibilidad } from "../servicios/servicioDisponibilidad";

import {
    formatearFecha,
    validarDisponibilidad,
} from "../validaciones/validacionesDisponibilidad";

export default function FormularioDisponibilidad({
    redirigirAlConsultar = false,
    consultaInicial = null,
    mesasIniciales = [],
    mensajeInicial = "",
}) {
    const router = useRouter();

    const [fecha, setFecha] = useState(
        consultaInicial
            ? new Date(`${consultaInicial.fecha}T00:00:00`)
            : undefined
    );

    const [hora, setHora] = useState(
        consultaInicial?.hora_inicio || ""
    );

    const [personas, setPersonas] = useState(
        String(consultaInicial?.numero_personas ?? 4)
    );

    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState(mensajeInicial);
    const [mesas, setMesas] = useState(mesasIniciales);
    const [consultando, setConsultando] = useState(false);
    const [consultaResultados, setConsultaResultados] =
        useState(consultaInicial);

    // Control de consultas automaticas
    const temporizador = useRef(null);
    const versionConsulta = useRef(0);

    // Limpiar consultas pendientes al salir de la pagina
    useEffect(() => {
        return () => {
            clearTimeout(temporizador.current);
            versionConsulta.current++;
        };
    }, []);

    // Invalidar consultas anteriores
    function invalidarConsulta() {
        clearTimeout(temporizador.current);
        temporizador.current = null;

        versionConsulta.current++;

        return versionConsulta.current;
    }

    // Limpiar errores y resultados anteriores
    function limpiarErrores(...campos) {
        invalidarConsulta();

        setErrores((anteriores) => {
            const nuevosErrores = { ...anteriores };

            campos.forEach((campo) => {
                delete nuevosErrores[campo];
            });

            return nuevosErrores;
        });

        setMensaje("");
        setMesas([]);
        setConsultando(false);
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

    // Actualizar cantidad de personas
    function cambiarPersonas(nuevaCantidad) {
        setPersonas(nuevaCantidad);

        limpiarErrores("personas");

        // Consultar automaticamente solo en disponibilidad
        if (!redirigirAlConsultar && fecha && hora) {

            const nuevosErrores = validarDisponibilidad(
                fecha,
                hora,
                nuevaCantidad
            );

            if (Object.keys(nuevosErrores).length > 0) {
                setErrores(nuevosErrores);
                return;
            }

            const datos = {
                fecha: formatearFecha(fecha),
                hora_inicio: hora,
                numero_personas: Number(nuevaCantidad),
            };

            iniciarConsulta(datos, 500);
        }
    }

    // Ejecutar la consulta al backend
    async function ejecutarConsulta(datos, version) {
        try {
            const mesasDisponibles =
                await consultarDisponibilidad(datos);

            // Ignorar respuestas de consultas anteriores
            if (version !== versionConsulta.current) {
                return;
            }

            setMesas(mesasDisponibles);
            setConsultaResultados(datos);

            if (mesasDisponibles.length === 0) {
                setMensaje(
                    "No hay mesas disponibles para este horario y cantidad de personas. Intenta modificar tu búsqueda."
                );
            }

        } catch (error) {

            if (version !== versionConsulta.current) {
                return;
            }

            console.error(
                "Error de disponibilidad:",
                error.message
            );

            setMensaje(
                "No pudimos consultar la disponibilidad. Inténtalo nuevamente."
            );

        } finally {

            if (version === versionConsulta.current) {
                setConsultando(false);
            }
        }
    }

    // Iniciar una consulta inmediata o automatica
    function iniciarConsulta(datos, espera = 0) {
        const version = invalidarConsulta();

        setMensaje("");
        setMesas([]);
        setConsultando(true);

        if (espera > 0) {
            temporizador.current = setTimeout(() => {
                temporizador.current = null;

                ejecutarConsulta(datos, version);
            }, espera);

        } else {
            ejecutarConsulta(datos, version);
        }
    }

    // Validar y consultar disponibilidad manualmente
    function manejarConsulta(evento) {
        evento.preventDefault();

        invalidarConsulta();

        setMensaje("");
        setMesas([]);
        setConsultando(false);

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

        // Redirigir desde la pagina principal
        if (redirigirAlConsultar) {

            const parametros = new URLSearchParams({
                fecha: datos.fecha,
                hora_inicio: datos.hora_inicio,
                numero_personas: String(datos.numero_personas),
            });

            router.push(
                `/disponibilidad?${parametros.toString()}`
            );

            return;
        }

        iniciarConsulta(datos);
    }

    return (
        <div className="mt-8 text-left">

            <form
                noValidate
                onSubmit={manejarConsulta}
                aria-busy={consultando}
            >
                {/* Campos del formulario */}
                <fieldset
                    className="grid min-w-0 grid-cols-1
                        items-start gap-4 md:grid-cols-3"
                >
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
                </fieldset>

                {/* Boton de consulta */}
                <button
                    type="submit"
                    disabled={consultando}
                    className="mt-5 w-full rounded-xl bg-primary
                        px-6 py-4 font-bold text-white
                        transition-all duration-200
                        hover:bg-secondary hover:shadow-md
                        active:scale-[0.99]
                        focus-visible:outline-2
                        focus-visible:outline-offset-4
                        focus-visible:outline-primary
                        disabled:cursor-wait
                        disabled:opacity-60"
                >
                    {consultando
                        ? "Buscando mesas disponibles..."
                        : "Consultar disponibilidad"}
                </button>

                {/* Mensajes informativos */}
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

                        <p className="text-sm text-muted">
                            {mensaje}
                        </p>
                    </div>
                )}
            </form>

            {/* Mostrar las mesas disponibles */}
            <ListaMesasDisponibles
                mesas={mesas}
                consulta={consultaResultados}
            />

        </div>
    );
}