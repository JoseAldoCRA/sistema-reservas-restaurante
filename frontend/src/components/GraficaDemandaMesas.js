// Mostrar la grafica de demanda de mesas
export default function GraficaDemandaMesas({ estadisticas }) {
  if (estadisticas.length === 0) {
    return null;
  }

  // Calcular las dimensiones de la grafica
  const ancho = Math.max(640, 80 + estadisticas.length * 65);
  const alto = 300;

  const margen = {
    superior: 30,
    inferior: 50,
    izquierdo: 60,
    derecho: 20,
  };

  const anchoUtil = ancho - margen.izquierdo - margen.derecho;

  const altoUtil = alto - margen.superior - margen.inferior;

  // Calcular la escala vertical
  const maximo = Math.max(1, ...estadisticas.map((mesa) => mesa.consultas));

  const intervalo = Math.max(1, Math.ceil(maximo / 4));
  const limiteSuperior = intervalo * 4;

  const niveles = Array.from({ length: 5 }, (_, indice) => indice * intervalo);

  const espacioBarra = anchoUtil / estadisticas.length;
  const anchoBarra = Math.min(42, espacioBarra * 0.65);

  const base = margen.superior + altoUtil;

  return (
    <section
      className="rounded-xl border border-[#E5DED5]
                            bg-white p-5 shadow-sm sm:p-6"
    >
      <header className="mb-5">
        <h2
          className="font-serif text-xl font-semibold
                               text-[#5C442F]"
        >
          Demanda por mesa
        </h2>

        <p className="mt-1 text-sm text-[#796D5E]">
          Apariciones acumuladas por número de mesa.
        </p>
      </header>

      {/* Contenedor adaptable a dispositivos moviles */}
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${ancho} ${alto}`}
          className="w-full"
          style={{ minWidth: `${ancho}px` }}
          role="img"
          aria-label="Gráfica de barras de demanda por mesa"
        >
          {/* Lineas horizontales y escala vertical */}
          {niveles.map((nivel) => {
            const y = base - (nivel / limiteSuperior) * altoUtil;

            return (
              <g key={nivel}>
                <line
                  x1={margen.izquierdo}
                  y1={y}
                  x2={ancho - margen.derecho}
                  y2={y}
                  stroke="#E5DED5"
                  strokeDasharray="4 4"
                />

                <text
                  x={margen.izquierdo - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="12"
                  fill="#796D5E"
                >
                  {nivel}
                </text>
              </g>
            );
          })}

          {/* Barras de demanda */}
          {estadisticas.map((mesa, indice) => {
            const alturaBarra = (mesa.consultas / limiteSuperior) * altoUtil;

            const x =
              margen.izquierdo + indice * espacioBarra + espacioBarra / 2;

            const y = base - alturaBarra;

            return (
              <g key={mesa.mesa_id}>
                <rect
                  x={x - anchoBarra / 2}
                  y={y}
                  width={anchoBarra}
                  height={alturaBarra}
                  rx="4"
                  fill={mesa.activa ? "#947456" : "#C5BDB3"}
                >
                  <title>
                    {`Mesa ${mesa.numero}: ${mesa.consultas} apariciones`}
                  </title>
                </rect>

                {/* Valor de la barra */}
                <text
                  x={x}
                  y={y - 8}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill="#5C442F"
                >
                  {mesa.consultas}
                </text>

                {/* Numero de mesa */}
                <text
                  x={x}
                  y={base + 22}
                  textAnchor="middle"
                  fontSize="12"
                  fill="#796D5E"
                >
                  {mesa.numero}
                </text>
              </g>
            );
          })}

          {/* Etiqueta del eje horizontal */}
          <text
            x={margen.izquierdo + anchoUtil / 2}
            y={alto - 5}
            textAnchor="middle"
            fontSize="12"
            fill="#796D5E"
          >
            Número de mesa
          </text>
        </svg>
      </div>

      {/* Leyenda de estados */}
      <div
        className="mt-4 flex flex-wrap justify-center
                            gap-5 text-sm text-[#796D5E]"
      >
        <span className="inline-flex items-center gap-2">
          <span
            className="h-3 w-3 rounded
                                     bg-[#947456]"
          />
          Mesa activa
        </span>

        <span className="inline-flex items-center gap-2">
          <span
            className="h-3 w-3 rounded
                                     bg-[#C5BDB3]"
          />
          Mesa inactiva
        </span>
      </div>
    </section>
  );
}
