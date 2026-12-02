const estadisticaRepository = require('../repositories/estadisticaRepository');
const mesaRepository = require('../repositories/mesaRepository');

// Consultar y organizar las estadisticas de demanda
async function obtenerDemandaMesas() {

    // Consultar Redis y PostgreSQL
    const [estadisticas, mesas] = await Promise.all([
        estadisticaRepository.obtenerDemandaMesas(),
        mesaRepository.consultarMesas(),
    ]);

    // Relacionar los identificadores con sus contadores
    const demandaPorMesa = new Map();

    for (let i = 0; i < estadisticas.length; i += 2) {

        const mesaId = String(estadisticas[i]);
        const consultas = Number(estadisticas[i + 1]);

        demandaPorMesa.set(mesaId, consultas);
    }

    // Integrar la informacion de cada mesa
    const resultado = mesas.map((mesa) => ({
        mesa_id: mesa.id,
        numero: mesa.numero,
        capacidad: mesa.capacidad,
        activa: mesa.activa,
        consultas: demandaPorMesa.get(String(mesa.id)) ?? 0,
    }));

    // Ordenar de mayor a menor demanda
    resultado.sort((a, b) =>
        b.consultas - a.consultas || a.numero - b.numero
    );

    return resultado;
}

module.exports = {
    obtenerDemandaMesas,
};