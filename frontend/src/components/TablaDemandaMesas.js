// Mostrar la clasificacion de mesas por demanda
export default function TablaDemandaMesas({ estadisticas }) {

    const formatoNumero = new Intl.NumberFormat("es-MX");

    return (
        <section className="rounded-xl border border-[#E5DED5]
                            bg-white p-5 shadow-sm sm:p-6">

            <header className="mb-5">

                <h2 className="font-serif text-xl font-semibold
                               text-[#5C442F]">
                    Clasificación de mesas
                </h2>

                <p className="mt-1 text-sm text-[#796D5E]">
                    Mesas ordenadas de mayor a menor demanda.
                </p>

            </header>

            <div className="overflow-x-auto">

                <table className="w-full min-w-[600px]
                                  text-left text-sm">

                    <thead className="bg-[#F9F7F3]
                                      text-[#5C442F]">

                        <tr>

                            <th scope="col" className="px-4 py-3">
                                Posición
                            </th>

                            <th scope="col" className="px-4 py-3">
                                Mesa
                            </th>

                            <th scope="col" className="px-4 py-3">
                                Capacidad
                            </th>

                            <th scope="col" className="px-4 py-3">
                                Consultas
                            </th>

                            <th scope="col" className="px-4 py-3">
                                Estado
                            </th>

                        </tr>

                    </thead>

                    <tbody className="divide-y divide-[#E5DED5]">

                        {estadisticas.map((mesa, indice) => (

                            <tr
                                key={mesa.mesa_id}
                                className="text-[#796D5E]
                                           hover:bg-[#F9F7F3]"
                            >

                                <td className="px-4 py-4">
                                    {indice + 1}
                                </td>

                                <td className="px-4 py-4
                                               font-medium
                                               text-[#5C442F]">
                                    Mesa {mesa.numero}
                                </td>

                                <td className="px-4 py-4">
                                    {mesa.capacidad} personas
                                </td>

                                <td className="px-4 py-4
                                               font-semibold
                                               text-[#5C442F]">
                                    {formatoNumero.format(
                                        mesa.consultas
                                    )}
                                </td>

                                <td className="px-4 py-4">

                                    <span
                                        className={`inline-flex
                                            rounded-full px-3 py-1
                                            text-xs font-medium
                                            ${mesa.activa
                                                ? "bg-green-50 text-green-700"
                                                : "bg-gray-100 text-gray-600"
                                            }`}
                                    >
                                        {mesa.activa
                                            ? "Activa"
                                            : "Inactiva"}
                                    </span>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            <footer className="mt-5 border-t border-[#E5DED5]
                               pt-4 text-sm text-[#796D5E]">

                Total de mesas: {estadisticas.length}

            </footer>

        </section>
    );
}