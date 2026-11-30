
import TarjetaPlatillo from "./TarjetaPlatillo";

// Datos provisionales para el prototipo visual
const platillos = [
    {
        id: 1,
        nombre: "Salmón a la parrilla",
        precio: 245,
        imagen_url: "/imagenes/platillos/SalmonParrilla.jpg",
    },
    {
        id: 2,
        nombre: "Pasta Alfredo",
        precio: 180,
        imagen_url: "/imagenes/platillos/PastaAlfredo.jpg",
    },
    {
        id: 3,
        nombre: "Pastel de chocolate",
        precio: 95,
        imagen_url: "/imagenes/platillos/PastelChocolate.jpg",
    },
];

export default function MenuDestacado() {
    return (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {platillos.map((platillo) => (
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
