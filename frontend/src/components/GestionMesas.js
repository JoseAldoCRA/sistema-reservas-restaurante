"use client";

import { useState, useRef, useEffect } from "react";

import {
    Armchair,
    Users,
    CircleCheck,
    CircleOff,
    AlertCircle,
    Plus,
    Search,
} from "lucide-react";

import TarjetaMesaAdmin from "./TarjetaMesaAdmin";
import ModalMesa from "./ModalMesa";

const formularioInicial = {
    numero: "",
    capacidad: "",
    activa: true,
};

// Indicador general
function Indicador({ icono: Icono, titulo, valor }) {
    return (
        <div className="rounded-xl border border-[#E1DFDB]
                        bg-white p-5 shadow-sm">

            <Icono
                size={24}
                className="mb-3 text-[#5C442F]"
            />

            <p className="text-sm text-[#796D5E]">
                {titulo}
            </p>

            <p className="mt-2 font-serif text-2xl font-semibold
                          text-[#5C442F]">
                {valor}
            </p>

        </div>
    );
}

// Mensajes de confirmacion y error
function AvisoMesa({ aviso, incierto }) {
    if (!aviso) return null;

    const colores = {
        exito: "bg-green-50 text-green-800",
        error: "bg-red-50 text-red-700",
        advertencia: "bg-amber-50 text-amber-800",
    };

    return (
        <div
            role={aviso.tipo === "exito" ? "status" : "alert"}
            className={`flex items-start gap-3 rounded-lg
                        p-4 text-sm ${colores[aviso.tipo]}`}
        >
            {aviso.tipo === "exito"
                ? <CircleCheck size={20} className="shrink-0" />
                : <AlertCircle size={20} className="shrink-0" />}

            <div>
                {aviso.texto}

                {incierto && (
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-2 block font-semibold underline"
                    >
                        Actualizar página
                    </button>
                )}
            </div>
        </div>
    );
}

export default function GestionMesas({ mesasIniciales = [] }) {
    const [mesas, setMesas] = useState(mesasIniciales);
    const [busqueda, setBusqueda] = useState("");
    const [filtro, setFiltro] = useState("todas");

    const [formulario, setFormulario] =
        useState(formularioInicial);

    const [modal, setModal] = useState(null);
    const [aviso, setAviso] = useState(null);
    const [ocupado, setOcupado] = useState(false);
    const [incierto, setIncierto] = useState(false);

    const procesando = useRef(false);

    const bloqueado = ocupado || incierto;

    // Mostrar las confirmaciones al cerrar la ventana
    useEffect(() => {
        if (modal !== null || !aviso || ocupado) {
            return;
        }

        const frame = requestAnimationFrame(() => {
            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        });

        return () => cancelAnimationFrame(frame);

    }, [modal, aviso, ocupado]);

    // Calcular los indicadores
    const mesasActivas = mesas.filter((mesa) => mesa.activa);

    const cantidadInactivas =
        mesas.length - mesasActivas.length;

    const capacidadActiva = mesasActivas.reduce(
        (total, mesa) => total + mesa.capacidad,
        0
    );

    // Buscar y filtrar las mesas
    const mesasFiltradas = mesas
        .filter((mesa) => {
            const coincideBusqueda =
                String(mesa.numero).includes(busqueda.trim());

            const coincideEstado =
                filtro === "todas" ||
                (filtro === "activas" && mesa.activa) ||
                (filtro === "inactivas" && !mesa.activa);

            return coincideBusqueda && coincideEstado;
        })
        .sort((a, b) => a.numero - b.numero);

    function cambiarCampo(evento) {
        const { name, value, checked, type } = evento.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: type === "checkbox" ? checked : value,
        }));
    }

    // Abrir registro
    function nuevaMesa() {
        if (bloqueado) return;

        setAviso(null);
        setFormulario({ ...formularioInicial });
        setModal({ tipo: "registro" });
    }

    // Abrir edicion
    function editarMesa(mesa) {
        if (bloqueado) return;

        setAviso(null);

        setFormulario({
            numero: String(mesa.numero),
            capacidad: String(mesa.capacidad),
            activa: mesa.activa,
        });

        setModal({
            tipo: "edicion",
            mesa,
        });
    }

    // Abrir confirmacion de eliminacion
    function solicitarEliminacion(mesa) {
        if (bloqueado || !mesa.activa) return;

        setAviso(null);

        setModal({
            tipo: "eliminacion",
            mesa,
        });
    }

    function cerrarModal() {
        if (procesando.current) return;

        setModal(null);
        setFormulario({ ...formularioInicial });

        if (!incierto) {
            setAviso(null);
        }
    }

    // Enviar operaciones al backend
    async function operar(metodo, id, datos) {
        if (procesando.current || incierto) {
            return false;
        }

        procesando.current = true;

        setOcupado(true);
        setAviso(null);

        try {
            const url = id === null
                ? "/api/mesas"
                : `/api/mesas?id=${id}`;

            const respuesta = await fetch(url, {
                method: metodo,
                headers: datos !== undefined
                    ? {
                        "Content-Type": "application/json",
                    }
                    : {},
                body: datos !== undefined
                    ? JSON.stringify(datos)
                    : undefined,
                cache: "no-store",
            });

            const resultado = await respuesta.json();

            if (respuesta.status === 401) {
                window.location.assign("/iniciar-sesion");
                return false;
            }

            if (respuesta.status >= 500) {
                throw new Error("Resultado incierto");
            }

            if (!respuesta.ok) {
                setAviso({
                    tipo: "error",
                    texto: resultado.mensaje ||
                        "No fue posible completar la operacion.",
                });

                return false;
            }

            const mesaActualizada = resultado.datos;

            // Verificar la respuesta antes de actualizar
            if (
                !mesaActualizada ||
                !Number.isInteger(mesaActualizada.id) ||
                mesaActualizada.id <= 0 ||
                !Number.isInteger(mesaActualizada.numero) ||
                mesaActualizada.numero <= 0 ||
                !Number.isInteger(mesaActualizada.capacidad) ||
                mesaActualizada.capacidad <= 0 ||
                typeof mesaActualizada.activa !== "boolean" ||
                (id !== null && mesaActualizada.id !== id)
            ) {
                throw new Error("Respuesta inesperada");
            }

            // Conservar el registro incluso si se elimina
            setMesas((anteriores) => {
                if (metodo === "POST") {
                    return [
                        ...anteriores.filter(
                            (mesa) => mesa.id !== mesaActualizada.id
                        ),
                        mesaActualizada,
                    ];
                }

                return anteriores.map((mesa) =>
                    mesa.id === id
                        ? mesaActualizada
                        : mesa
                );
            });

            setAviso({
                tipo: resultado.advertencia
                    ? "advertencia"
                    : "exito",
                texto:
                    (resultado.mensaje || "Operacion completada.") +
                    (resultado.advertencia
                        ? ` ${resultado.advertencia}`
                        : ""),
            });

            setModal(null);
            setFormulario({ ...formularioInicial });

            if (metodo === "POST") {
                setBusqueda("");
                setFiltro("todas");
            }

            return true;

        } catch {
            setIncierto(true);

            setAviso({
                tipo: "error",
                texto:
                    "No fue posible verificar el resultado. " +
                    "Actualiza la página antes de repetir la operación.",
            });

            return false;

        } finally {
            procesando.current = false;
            setOcupado(false);
        }
    }

    // Registrar o modificar una mesa
    async function guardarMesa(evento) {
        evento.preventDefault();

        if (
            !modal ||
            !["registro", "edicion"].includes(modal.tipo)
        ) {
            return;
        }

        const numero = Number(formulario.numero);
        const capacidad = Number(formulario.capacidad);

        if (
            !Number.isInteger(numero) ||
            numero < 1 ||
            numero > 2147483647 ||
            !Number.isInteger(capacidad) ||
            capacidad < 1 ||
            capacidad > 2147483647
        ) {
            setAviso({
                tipo: "error",
                texto:
                    "El número y la capacidad deben ser enteros positivos.",
            });

            return;
        }

        const datos = {
            numero,
            capacidad,
        };

        if (modal.tipo === "registro") {
            datos.activa = formulario.activa;

            await operar("POST", null, datos);

        } else {
            await operar("PUT", modal.mesa.id, datos);
        }
    }

    // Activar o desactivar
    async function cambiarEstadoMesa(mesa) {
        await operar(
            "PATCH",
            mesa.id,
            {
                activa: !mesa.activa,
            }
        );
    }

    // Eliminar logicamente
    async function eliminarMesa() {
        if (modal?.tipo !== "eliminacion") {
            return;
        }

        await operar("DELETE", modal.mesa.id);
    }

    return (
        <section className="space-y-6">

            {!modal && (
                <AvisoMesa
                    aviso={aviso}
                    incierto={incierto}
                />
            )}

            {/* Indicadores generales */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

                <Indicador
                    icono={Armchair}
                    titulo="Mesas registradas"
                    valor={mesas.length}
                />

                <Indicador
                    icono={CircleCheck}
                    titulo="Mesas activas"
                    valor={mesasActivas.length}
                />

                <Indicador
                    icono={CircleOff}
                    titulo="Mesas inactivas"
                    valor={cantidadInactivas}
                />

                <Indicador
                    icono={Users}
                    titulo="Capacidad activa"
                    valor={`${capacidadActiva} personas`}
                />

            </div>

            {/* Encabezado de operaciones */}
            <div className="flex flex-wrap items-center
                            justify-between gap-4">

                <p className="text-sm text-[#796D5E]">
                    {mesas.length} mesas registradas
                </p>

                <button
                    type="button"
                    onClick={nuevaMesa}
                    disabled={bloqueado}
                    className="inline-flex items-center gap-2
                               rounded-lg bg-[#5C442F]
                               px-5 py-3 text-sm font-medium
                               text-white hover:bg-[#634C37]
                               disabled:opacity-50"
                >
                    <Plus size={19} />
                    Nueva mesa
                </button>

            </div>

            {/* Buscador */}
            <div className="flex items-center gap-3 rounded-lg
                            border border-[#E1DFDB] bg-white
                            px-4 py-3">

                <Search
                    size={20}
                    className="text-[#796D5E]"
                />

                <input
                    type="search"
                    aria-label="Buscar por numero de mesa"
                    placeholder="Buscar por número de mesa..."
                    value={busqueda}
                    onChange={(evento) =>
                        setBusqueda(evento.target.value)
                    }
                    className="w-full bg-transparent
                               text-sm outline-none"
                />

            </div>

            {/* Filtros */}
            <div className="flex flex-wrap gap-2">

                {[
                    ["todas", "Todas"],
                    ["activas", "Activas"],
                    ["inactivas", "Inactivas"],
                ].map(([valor, etiqueta]) => (

                    <button
                        key={valor}
                        type="button"
                        aria-pressed={filtro === valor}
                        onClick={() => setFiltro(valor)}
                        className={`rounded-full border
                                    px-4 py-2 text-sm ${
                            filtro === valor
                                ? "border-[#5C442F] bg-[#5C442F] text-white"
                                : "border-[#E1DFDB] bg-white text-[#5C442F] hover:bg-[#F9F7F3]"
                        }`}
                    >
                        {etiqueta}
                    </button>

                ))}

            </div>

            <p className="text-sm text-[#796D5E]">
                Mostrando {mesasFiltradas.length} de {mesas.length} mesas
            </p>

            {/* Tarjetas */}
            <div className="grid gap-6 sm:grid-cols-2
                            lg:grid-cols-3">

                {mesasFiltradas.map((mesa) => (

                    <TarjetaMesaAdmin
                        key={mesa.id}
                        mesa={mesa}
                        bloqueado={bloqueado}
                        onEditar={editarMesa}
                        onCambiarEstado={cambiarEstadoMesa}
                        onEliminar={solicitarEliminacion}
                    />

                ))}

            </div>

            {/* Resultados vacios */}
            {mesasFiltradas.length === 0 && (
                <div className="rounded-xl border border-[#E1DFDB]
                                bg-white p-10 text-center">

                    <Armchair
                        size={36}
                        className="mx-auto mb-4 text-[#796D5E]"
                    />

                    <p className="text-[#796D5E]">
                        No se encontraron mesas.
                    </p>

                    <button
                        type="button"
                        onClick={() => {
                            setBusqueda("");
                            setFiltro("todas");
                        }}
                        className="mt-4 text-sm text-[#5C442F]
                                   underline"
                    >
                        Limpiar filtros
                    </button>

                </div>
            )}

            {/* Ventanas modales */}
            <ModalMesa
                modal={modal}
                formulario={formulario}
                ocupado={ocupado}
                bloqueado={bloqueado}
                aviso={aviso ? (
                    <AvisoMesa
                        aviso={aviso}
                        incierto={incierto}
                    />
                ) : null}
                onCambiarCampo={cambiarCampo}
                onCerrar={cerrarModal}
                onGuardar={guardarMesa}
                onEliminar={eliminarMesa}
            />

        </section>
    );
}