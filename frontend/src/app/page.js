
import BarraNavegacion from "../components/BarraNavegacion";
import ImagenPrincipal from "../components/ImagenPrincipal";
import FormularioDisponibilidad from "../components/FormularioDisponibilidad";
import MenuDestacado from "../components/menu/MenuDestacado";

export default function PaginaPrincipal() {
    return (
        <>
            <BarraNavegacion />

            <main className="mx-auto max-w-7xl px-5 py-5 lg:px-8">

                {/* Presentación del restaurante */}
                <ImagenPrincipal />

                {/* Consulta de disponibilidad */}
                <section
                    id="reservar"
                    className="scroll-mt-8 py-8 text-center"
                >
                    <h1 className="font-serif text-3xl font-semibold text-primary md:text-4xl">
                        Reserva tu próxima experiencia
                    </h1>

                    <p className="mt-3 text-muted">
                        Consulta nuestras mesas disponibles y elige el mejor momento para visitarnos.
                    </p>

                    <FormularioDisponibilidad redirigirAlConsultar={true} />
                </section>

                {/* Menú destacado */}
                <section
                    id="menu"
                    className="scroll-mt-8 border-t border-border py-8 text-center"
                >
                    <h2 className="font-serif text-2xl font-semibold text-primary md:text-3xl">
                        Conoce nuestro menú
                    </h2>

                    <MenuDestacado />
                </section>

            </main>
        </>
    );
}
