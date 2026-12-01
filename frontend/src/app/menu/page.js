import BarraNavegacion from "../../components/BarraNavegacion";
import TarjetaPlatillo from "../../components/menu/TarjetaPlatillo";
import { obtenerMenusDisponibles } from "../../servicios/servicioMenu";

export default async function PaginaMenu() {
    let platillos = [];
    let errorConsulta = false;

    try {
        platillos = await obtenerMenusDisponibles();
    } catch (error) {
        console.error("Error al consultar el menu:", error.message);
        errorConsulta = true;
    }

    // Obtener las categorias sin duplicados
    const categorias = [
        ...new Set(platillos.map((platillo) => platillo.categoria)),
    ];

    return (
        <>
            <BarraNavegacion />

            <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">

                <header className="mb-10 text-center">
                    <h1 className="font-serif text-4xl font-bold text-primary">
                        Nuestro menú
                    </h1>

                    <p className="mt-3 text-muted">
                        Descubre los platillos que tenemos preparados para ti.
                    </p>
                </header>

                {errorConsulta ? (
                    <p className="text-center text-muted">
                        No fue posible consultar el menú.
                    </p>
                ) : platillos.length === 0 ? (
                    <p className="text-center text-muted">
                        No hay platillos disponibles.
                    </p>
                ) : (
                    categorias.map((categoria) => (
                        <section key={categoria} className="mb-12">

                            <h2 className="mb-6 border-b border-border pb-3 font-serif text-2xl font-semibold text-primary">
                                {categoria}
                            </h2>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

                                {platillos
                                    .filter((platillo) => platillo.categoria === categoria)
                                    .map((platillo) => (
                                        <TarjetaPlatillo
                                            key={platillo.id}
                                            nombre={platillo.nombre}
                                            precio={platillo.precio}
                                            imagen={platillo.imagen_url}
                                            descripcion={platillo.descripcion}

                                        />
                                    ))}

                            </div>

                        </section>
                    ))
                )}

            </main>
        </>
    );
}