import Image from "next/image";
import { Utensils } from "lucide-react";

export default function TarjetaPlatillo({
    nombre,
    precio,
    imagen,
    descripcion,
}) {
    const precioFormateado = `$${Number(precio).toFixed(2)}`;

    return (
        <article className="overflow-hidden rounded-xl border border-border bg-surface transition-shadow duration-300 hover:shadow-lg">

            <div className="relative aspect-[4/3] w-full overflow-hidden">

                {imagen ? (
                    <Image
                        src={imagen}
                        alt={nombre}
                        fill
                        sizes="(max-width: 767px) 100vw, 33vw"
                        className="object-cover"
                    />
                ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-background text-muted">
                        <Utensils size={48} strokeWidth={1.5} />

                        <span className="text-sm">
                            Imagen no disponible
                        </span>
                    </div>
                )}

            </div>

            <div className="p-5 text-center">
                <h3 className="font-serif text-lg font-semibold text-primary">
                    {nombre}
                </h3>

                {descripcion && (
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                        {descripcion}
                    </p>
                )}

                <p className="mt-2 text-lg font-bold text-primary">
                    {precioFormateado}
                </p>
            </div>

        </article>
    );
}