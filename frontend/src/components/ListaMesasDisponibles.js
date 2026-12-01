import { Armchair, Users, CheckCircle } from "lucide-react";

export default function ListaMesasDisponibles({ mesas }) {

    if (mesas.length === 0) {
        return null;
    }

    return (
        <section className="mt-8">

            <div className="mb-6">
                <h2 className="font-serif text-2xl font-semibold text-primary">
                    Mesas disponibles
                </h2>

                <p className="mt-2 text-sm text-muted">
                    Encuentra la mesa ideal para tu próxima visita.
                </p>

                <p className="mt-3 text-sm font-medium text-primary">
                    {mesas.length} {mesas.length === 1
                        ? "mesa disponible"
                        : "mesas disponibles"}
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                {mesas.map((mesa) => (
                    <article
                        key={mesa.id}
                        className="flex flex-col items-center rounded-xl
                            border border-border bg-surface p-6
                            text-center transition-shadow duration-200
                            hover:shadow-md"
                    >
                        <div className="mb-4 flex h-20 w-20
                            items-center justify-center rounded-full
                            bg-background text-primary"
                        >
                            <Armchair
                                size={40}
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        </div>

                        <h3 className="font-serif text-xl font-semibold text-primary">
                            Mesa {mesa.numero}
                        </h3>

                        <div className="mt-3 flex items-center gap-2 text-muted">
                            <Users size={18} strokeWidth={1.7} />

                            <span className="text-sm">
                                Hasta {mesa.capacidad} personas
                            </span>
                        </div>

                        <div className="mt-4 flex items-center gap-2
                            text-sm font-medium text-green-700"
                        >
                            <CheckCircle size={16} />
                            Disponible
                        </div>
                    </article>
                ))}

            </div>

        </section>
    );
}