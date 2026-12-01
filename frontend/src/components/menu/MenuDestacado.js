import TarjetaPlatillo from "./TarjetaPlatillo";

import {
    obtenerMenusDisponibles,
} from "../../servicios/servicioMenu";

export default async function MenuDestacado() {
    let platillos;

    // Consultar los platillos desde el backend
    try {
        platillos = await obtenerMenusDisponibles();
    } catch (error) {
        console.error("Error al obtener el menu:", error.message);

        return (
            <p className="mt-8 text-muted">
                No fue posible consultar el menú.
                Inténtalo nuevamente más tarde.
            </p>
        );
    }

    // Comprobar si existen platillos disponibles
    if (platillos.length === 0) {
        return (
            <p className="mt-8 text-muted">
                No hay platillos disponibles por el momento.
            </p>
        );
    }

    // Mostrar los primeros tres platillos disponibles
    return (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {platillos.slice(0, 3).map((platillo) => (
                <TarjetaPlatillo
                    key={platillo.id}
                    nombre={platillo.nombre}
                    precio={platillo.precio}
                    imagen={platillo.imagen_url}
                />
            ))}
        </div>
    );
}