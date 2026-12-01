import BarraNavegacion from "../../components/BarraNavegacion";
import FormularioDisponibilidad from "../../components/FormularioDisponibilidad";
import { consultarAPI } from "../../servicios/api";

export default async function PaginaDisponibilidad({ searchParams }) {

    // Recuperar los parametros de la URL
    const parametros = await searchParams;

    const {
        fecha,
        hora_inicio,
        numero_personas,
    } = parametros;

    let consultaInicial = null;
    let mesasIniciales = [];
    let mensajeInicial = "";

    // Comprobar si recibimos los datos de una consulta
    if (fecha || hora_inicio || numero_personas) {

        const fechaValida =
            typeof fecha === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
            !Number.isNaN(Date.parse(fecha)) &&
            new Date(fecha).toISOString().slice(0, 10) === fecha;

        const horaValida =
            typeof hora_inicio === "string" &&
            /^(1[2-9]|2[01]):00$/.test(hora_inicio);

        const personasValidas =
            typeof numero_personas === "string" &&
            /^\d+$/.test(numero_personas) &&
            Number.isSafeInteger(Number(numero_personas)) &&
            Number(numero_personas) > 0;

        if (fechaValida && horaValida && personasValidas) {

            consultaInicial = {
                fecha,
                hora_inicio,
                numero_personas: Number(numero_personas),
            };

            const datos = new URLSearchParams({
                fecha,
                hora_inicio,
                numero_personas,
            });

            // Consultar automaticamente el backend
            try {
                const respuesta = await consultarAPI(
                    `/disponibilidad?${datos.toString()}`
                );

                if (!Array.isArray(respuesta.datos)) {
                    throw new Error("Respuesta no valida");
                }

                mesasIniciales = respuesta.datos;

                if (mesasIniciales.length === 0) {
                    mensajeInicial =
                        "No hay mesas disponibles para este horario. Intenta seleccionar otro.";
                }

            } catch (error) {
                console.error(error.message);

                mensajeInicial =
                    "No pudimos consultar la disponibilidad. Revisa los datos e inténtalo nuevamente.";
            }

        } else {
            mensajeInicial =
                "Los datos de la consulta no son válidos.";
        }
    }

    return (
        <>
            <BarraNavegacion />

            <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">

                <header className="mb-8 text-center">
                    <h1 className="font-serif text-4xl font-bold text-primary">
                        Encuentra tu mesa
                    </h1>

                    <p className="mt-3 text-muted">
                        Selecciona la fecha, el horario y la cantidad de
                        personas para tu próxima visita.
                    </p>
                </header>

                <FormularioDisponibilidad
                    key={JSON.stringify(consultaInicial)}
                    consultaInicial={consultaInicial}
                    mesasIniciales={mesasIniciales}
                    mensajeInicial={mensajeInicial}
                />

            </main>
        </>
    );
}