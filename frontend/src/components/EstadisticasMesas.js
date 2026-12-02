import { Armchair, BarChart3, CheckCircle2 } from "lucide-react";
import GraficaDemandaMesas from "./GraficaDemandaMesas";
import TablaDemandaMesas from "./TablaDemandaMesas";

// Mostrar un indicador de las estadisticas
function TarjetaIndicador({ titulo, valor, icono: Icono }) {
  return (
    <article
      className="rounded-xl border border-[#E5DED5]
                            bg-white p-5 shadow-sm"
    >
      <Icono size={24} className="mb-3 text-[#947456]" aria-hidden="true" />

      <p className="text-sm text-[#796D5E]">{titulo}</p>

      <p
        className="mt-2 text-3xl font-semibold
                          text-[#5C442F]"
      >
        {valor}
      </p>
    </article>
  );
}

// Mostrar las estadisticas de demanda de mesas
export default function EstadisticasMesas({ estadisticas }) {
  const totalMesas = estadisticas.length;

  const totalConsultas = estadisticas.reduce(
    (total, mesa) => total + mesa.consultas,
    0,
  );

  const mesasActivas = estadisticas.filter((mesa) => mesa.activa).length;

  const formatoNumero = new Intl.NumberFormat("es-MX");

  return (
    <section className="space-y-6">
      {/* Indicadores generales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <TarjetaIndicador
          titulo="Mesas registradas"
          valor={formatoNumero.format(totalMesas)}
          icono={Armchair}
        />

        <TarjetaIndicador
          titulo="Apariciones acumuladas"
          valor={formatoNumero.format(totalConsultas)}
          icono={BarChart3}
        />

        <TarjetaIndicador
          titulo="Mesas activas"
          valor={formatoNumero.format(mesasActivas)}
          icono={CheckCircle2}
        />
      </div>

      {/* Estado sin registros de demanda */}
      {totalConsultas === 0 && (
        <div
          className="rounded-xl border border-[#E5DED5]
                                bg-white p-8 text-center"
        >
          <BarChart3
            size={36}
            className="mx-auto mb-3 text-[#947456]"
            aria-hidden="true"
          />

          <h2 className="font-semibold text-[#5C442F]">
            Todavía no hay registros de demanda
          </h2>

          <p className="mt-2 text-sm text-[#796D5E]">
            Las estadísticas se actualizarán conforme se realicen consultas de
            disponibilidad.
          </p>
        </div>
      )}
      {/* Grafica de demanda */}
      {totalConsultas > 0 && (
        <GraficaDemandaMesas estadisticas={estadisticas} />
      )}

      {/* Tabla de clasificacion */}
      {totalMesas > 0 && <TablaDemandaMesas estadisticas={estadisticas} />}
    </section>
  );
}
