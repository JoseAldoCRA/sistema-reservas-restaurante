
"use client";

import { useState } from "react";
import { CalendarDays, Clock, Users } from "lucide-react";

export default function FormularioDisponibilidad() {
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [personas, setPersonas] = useState("4");
  const [mensaje, setMensaje] = useState("");

  const horarios = Array.from({ length: 23 }, (_, indice) => {
    return `${String(indice).padStart(2, "0")}:00`;
  });

  function consultarDisponibilidad(evento) {
    evento.preventDefault();

    const fechaSeleccionada = new Date(`${fecha}T${hora}:00`);

    if (fechaSeleccionada <= new Date()) {
      setMensaje("Selecciona una fecha y horario futuros.");
      return;
    }

    const datos = {
      fecha: fecha,
      hora_inicio: hora,
      numero_personas: Number(personas),
    };

    console.log("Consulta de disponibilidad:", datos);

    setMensaje(
      "Datos válidos. La consulta de mesas estará disponible al conectar la API."
    );
  }

  return (
    <form
      onSubmit={consultarDisponibilidad}
      onChange={() => setMensaje("")}
      className="mt-8 text-left"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        {/* Fecha */}
        <div className="rounded-lg border border-border bg-surface p-4">
          <label
            htmlFor="fecha"
            className="mb-3 block text-sm font-bold text-primary"
          >
            Fecha
          </label>

          <div className="flex items-center gap-3">
            <CalendarDays
              size={20}
              strokeWidth={1.5}
              className="shrink-0 text-primary"
              aria-hidden="true"
            />

            <input
              id="fecha"
              name="fecha"
              type="date"
              value={fecha}
              onChange={(evento) => setFecha(evento.target.value)}
              required
              className="w-full min-w-0 bg-transparent text-sm text-foreground"
            />
          </div>
        </div>

        {/* Horario */}
        <div className="rounded-lg border border-border bg-surface p-4">
          <label
            htmlFor="horario"
            className="mb-3 block text-sm font-bold text-primary"
          >
            Horario
          </label>

          <div className="flex items-center gap-3">
            <Clock
              size={20}
              strokeWidth={1.5}
              className="shrink-0 text-primary"
              aria-hidden="true"
            />

            <select
              id="horario"
              name="hora_inicio"
              value={hora}
              onChange={(evento) => setHora(evento.target.value)}
              required
              className="w-full bg-transparent text-sm text-foreground"
            >
              <option value="">Seleccionar hora</option>

              {horarios.map((horario) => (
                <option key={horario} value={horario}>
                  {horario}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Número de personas */}
        <div className="rounded-lg border border-border bg-surface p-4">
          <label
            htmlFor="personas"
            className="mb-3 block text-sm font-bold text-primary"
          >
            Personas
          </label>

          <div className="flex items-center gap-3">
            <Users
              size={20}
              strokeWidth={1.5}
              className="shrink-0 text-primary"
              aria-hidden="true"
            />

            <input
              id="personas"
              name="numero_personas"
              type="number"
              min="1"
              step="1"
              value={personas}
              onChange={(evento) => setPersonas(evento.target.value)}
              required
              className="w-full bg-transparent text-sm text-foreground"
            />
          </div>
        </div>

      </div>

      {/* Botón de consulta */}
      <button
        type="submit"
        className="mt-4 w-full rounded-lg bg-primary px-6 py-4 font-bold text-white hover:bg-secondary"
      >
        Consultar disponibilidad
      </button>

      {/* Mensajes del formulario */}
      {mensaje && (
        <p
          role="status"
          className="mt-4 rounded-lg border border-border bg-surface p-4 text-center text-sm text-primary"
        >
          {mensaje}
        </p>
      )}
    </form>
  );
}
