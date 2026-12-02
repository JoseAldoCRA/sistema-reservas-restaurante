import BarraNavegacion from "@/components/BarraNavegacion";

export default function CargandoEstadisticas() {

    return (
        <>
            <BarraNavegacion />

            <main className="min-h-[80vh] bg-[#F9F7F3]
                             px-5 py-10 lg:px-8">

                <div
                    className="mx-auto max-w-7xl"
                    role="status"
                    aria-label="Cargando estadísticas"
                    aria-busy="true"
                >

                    <span className="sr-only">
                        Cargando estadísticas de demanda...
                    </span>

                    <div
                        className="space-y-6 motion-safe:animate-pulse"
                        aria-hidden="true"
                    >

                        {/* Encabezado */}
                        <div className="h-4 w-48 rounded
                                        bg-[#E5DED5]" />

                        <div className="h-9 w-72 max-w-full
                                        rounded bg-[#E5DED5]" />

                        <div className="h-4 w-full max-w-xl
                                        rounded bg-[#E5DED5]" />

                        {/* Indicadores */}
                        <div className="grid grid-cols-1
                                        gap-4 sm:grid-cols-3">

                            {[1, 2, 3].map((indicador) => (

                                <div
                                    key={indicador}
                                    className="rounded-xl border
                                               border-[#E5DED5]
                                               bg-white p-5"
                                >

                                    <div className="mb-4 h-6 w-6
                                                    rounded bg-[#E5DED5]" />

                                    <div className="mb-3 h-4 w-32
                                                    rounded bg-[#E5DED5]" />

                                    <div className="h-8 w-16 rounded
                                                    bg-[#E5DED5]" />

                                </div>

                            ))}

                        </div>

                        {/* Grafica */}
                        <div className="rounded-xl border
                                        border-[#E5DED5]
                                        bg-white p-6">

                            <div className="mb-6 h-6 w-48
                                            rounded bg-[#E5DED5]" />

                            <div className="h-72 rounded-lg
                                            bg-[#F3EFE9]" />

                        </div>

                        {/* Tabla */}
                        <div className="rounded-xl border
                                        border-[#E5DED5]
                                        bg-white p-6">

                            <div className="mb-6 h-6 w-48
                                            rounded bg-[#E5DED5]" />

                            {[1, 2, 3, 4, 5].map((fila) => (

                                <div
                                    key={fila}
                                    className="my-4 h-10 rounded
                                               bg-[#F3EFE9]"
                                />

                            ))}

                        </div>

                    </div>

                </div>

            </main>
        </>
    );
}