const express = require('express');
const cors = require('cors');
require('dotenv').config();

const supabase = require('./config/supabase');
const menuRoutes = require('./routes/menuRoutes');
const disponibilidadRoutes = require('./routes/disponibilidadRoutes');
const authRoutes = require("./routes/authRoutes");
const reservaRoutes = require("./routes/reservaRoutes");
const notificacionRoutes = require("./routes/notificacionRoutes");
const mesaRoutes = require("./routes/mesaRoutes");
const estadisticaRoutes = require("./routes/estadisticaRoutes");

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000'
}));

app.use(express.json());

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({
        mensaje: 'API del Sistema de Reservas de Restaurante',
        estado: 'Servidor funcionando correctamente'
    });
});

// Prueba de conexion con Supabase
if (process.env.NODE_ENV !== 'production') {
    app.get('/api/prueba-conexion', async (req, res) => {
        try {
            const { data, error } = await supabase
                .from('mesas')
                .select('id, numero, capacidad');

            if (error) {
                throw error;
            }

            res.json({
                mensaje: 'Conexion exitosa con Supabase',
                estado: 'Conectado',
                datos: data
            });

        } catch (error) {
            console.error('Error de conexion:', error.message);

            res.status(500).json({
                mensaje: 'Error al conectar con Supabase',
                estado: 'Error'
            });
        }
    });
}

// Rutas del sistema
app.use('/api/menus', menuRoutes);
app.use('/api/disponibilidad', disponibilidadRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/reservas", reservaRoutes);
app.use("/api/notificaciones", notificacionRoutes);
app.use("/api/mesas", mesaRoutes);
app.use("/api/estadisticas", estadisticaRoutes);

// Manejo de rutas inexistentes
app.use((req, res) => {
    res.status(404).json({
        mensaje: 'Ruta no encontrada'
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
});