
import Image from "next/image";

export default function TarjetaPlatillo({
    nombre,
    precio,
    imagen,
}) {
    const precioFormateado = new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
        currencyDisplay: "narrowSymbol",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(precio));

    return (
        <article className="overflow-hidden rounded-xl border border-border bg-surface transition-shadow duration-300 hover:shadow-lg">

            {/* Fotografía del platillo */}
            <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                    src={imagen}
                    alt={nombre}
                    fill
                    sizes="(max-width: 767px) 100vw, 33vw"
                    className="object-cover"
                />
            </div>

            {/* Información del platillo */}
            <div className="p-5 text-center">
                <h3 className="font-serif text-lg font-semibold text-primary">
                    {nombre}
                </h3>

                <p className="mt-2 text-lg font-bold text-primary">
                    {precioFormateado}
                </p>
            </div>
        </article>
    );
}
