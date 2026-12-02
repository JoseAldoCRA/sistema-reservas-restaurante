"use client";

import { useState, useRef, useEffect } from "react";

import IndicadoresReservas from "./IndicadoresReservas";
import FiltrosReservas from "./FiltrosReservas";
import TablaReservas from "./TablaReservas";
import DetalleReserva from "./DetalleReserva";

// Normalizar texto para facilitar las busquedas
function normalizarTexto(valor) {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Administrar la visualizacion de reservaciones
export default function GestionReservas({ reservas = [] }) {
  const [busqueda, setBusqueda] = useState("");
  const [fecha, setFecha] = useState("");
  const [estado, setEstado] = useState("todos");

  const [seleccionada, setSeleccionada] = useState(null);
  const referenciaDetalle = useRef(null);

  const textoBusqueda = normalizarTexto(busqueda);

  // Filtrar reservaciones
  const reservasFiltradas = reservas.filter((reserva) => {
    const textoReserva = normalizarTexto(
      `${reserva.id} #${reserva.id} ` +
        `${reserva.usuario?.nombre ?? ""} ` +
        `Mesa ${reserva.mesa?.numero ?? ""}`,
    );

    const coincideBusqueda = textoReserva.includes(textoBusqueda);

    const coincideFecha = !fecha || reserva.fecha === fecha;

    const coincideEstado = estado === "todos" || reserva.estado === estado;

    return coincideBusqueda && coincideFecha && coincideEstado;
  });

  // Recuperar el detalle seleccionado
  const detalle = reservasFiltradas.find(
    (reserva) => reserva.id === seleccionada,
  );

  // Desplazar la pagina hacia el detalle seleccionado
  useEffect(() => {
    if (seleccionada === null) return;

    const elemento = referenciaDetalle.current;

    if (!elemento) return;

    const reducirMovimiento = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    elemento.scrollIntoView({
      behavior: reducirMovimiento ? "auto" : "smooth",
      block: "start",
    });
  }, [seleccionada]);

  // Restablecer los filtros
  function limpiarFiltros() {
    setBusqueda("");
    setFecha("");
    setEstado("todos");
    setSeleccionada(null);
  }

  // Abrir o cerrar los detalles
  function seleccionarReserva(id) {
    setSeleccionada((anterior) => (anterior === id ? null : id));
  }

  return (
    <div className="space-y-6">
      <IndicadoresReservas reservas={reservas} />

      <FiltrosReservas
        busqueda={busqueda}
        fecha={fecha}
        estado={estado}
        cambiarBusqueda={(valor) => {
          setBusqueda(valor);
          setSeleccionada(null);
        }}
        cambiarFecha={(valor) => {
          setFecha(valor);
          setSeleccionada(null);
        }}
        cambiarEstado={(valor) => {
          setEstado(valor);
          setSeleccionada(null);
        }}
        limpiarFiltros={limpiarFiltros}
      />

      <TablaReservas
        reservas={reservasFiltradas}
        totalReservas={reservas.length}
        reservaSeleccionada={seleccionada}
        seleccionarReserva={seleccionarReserva}
      />

      {detalle && (
        <div ref={referenciaDetalle} className="scroll-mt-6">
          <DetalleReserva
            reserva={detalle}
            cerrar={() => setSeleccionada(null)}
          />
        </div>
      )}
    </div>
  );
}
