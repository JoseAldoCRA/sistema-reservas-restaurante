import BarraNavegacion from "@/components/BarraNavegacion";

export default function LoadingReservas() {

    return (
        <>
            <BarraNavegacion />

            <main className="min-h-[80vh] bg-background
                             px-5 py-10 lg:px-8">

                <div
                    role="status"
                    aria-busy="true"
                    className="mx-auto max-w-7xl"
                >

                    <span className="sr-only">
                        Cargando reservaciones...
                    </span>

                    <div
                        aria-hidden="true"
                        className="space-y-6
                                   motion-safe:animate-pulse"
                    >

                        {/* Encabezado */}
                        <div className="space-y-4">

                            <div className="h-4 w-52 max-w-full
                                            rounded bg-[#E5DED5]" />

                            <div className="h-9 w-72 max-w-full
                                            rounded bg-[#E5DED5]" />

                            <div className="h-4 w-96 max-w-full
                                            rounded bg-[#E5DED5]" />

                        </div>

                        {/* Indicadores */}
                        <div className="grid grid-cols-1 gap-4
                                        sm:grid-cols-2 xl:grid-cols-4">

                            {Array.from({ length: 4 }, (_, indice) => (

                                <div
                                    key={indice}
                                    className="rounded-2xl border
                                               border-border bg-surface
                                               p-5 shadow-sm"
                                >

                                    <div className="mb-4 h-12 w-12
                                                    rounded-xl
                                                    bg-background" />

                                    <div className="h-4 w-32
                                                    rounded bg-[#E5DED5]" />

                                    <div className="mt-3 h-8 w-12
                                                    rounded bg-[#E5DED5]" />

                                </div>

                            ))}

                        </div>

                        {/* Filtros */}
                        <div className="rounded-2xl border
                                        border-border bg-surface
                                        p-5 shadow-sm">

                            <div className="mb-5 h-6 w-48
                                            rounded bg-[#E5DED5]" />

                            <div className="grid gap-4
                                            lg:grid-cols-2
                                            xl:grid-cols-4">

                                <div className="h-24 rounded-xl
                                                bg-background
                                                lg:col-span-2" />

                                <div className="h-24 rounded-xl
                                                bg-background" />

                                <div className="h-24 rounded-xl
                                                bg-background" />

                            </div>

                            <div className="mt-5 ml-auto h-10 w-36
                                            rounded-lg bg-background" />

                        </div>

                        {/* Tabla */}
                        <div className="overflow-hidden rounded-2xl
                                        border border-border
                                        bg-surface shadow-sm">

                            <div className="space-y-3 border-b
                                            border-border p-5">

                                <div className="h-6 w-56 max-w-full
                                                rounded bg-[#E5DED5]" />

                                <div className="h-4 w-40
                                                rounded bg-[#E5DED5]" />

                            </div>

                            <div className="overflow-hidden">

                                <div className="min-w-[950px]">

                                    {Array.from(
                                        { length: 4 },
                                        (_, indice) => (

                                            <div
                                                key={indice}
                                                className="grid grid-cols-8
                                                           gap-4 border-b
                                                           border-border p-5
                                                           last:border-b-0"
                                            >

                                                {Array.from(
                                                    { length: 8 },
                                                    (_, columna) => (

                                                        <div
                                                            key={columna}
                                                            className="h-4
                                                                       rounded
                                                                       bg-[#E5DED5]"
                                                        />

                                                    )
                                                )}

                                            </div>

                                        )
                                    )}

                                </div>

                            </div>

                        </div>

                    </div>

                    <p className="mt-6 text-center text-sm text-muted"
                       aria-hidden="true">
                        Cargando reservaciones...
                    </p>

                </div>

            </main>
        </>
    );

}