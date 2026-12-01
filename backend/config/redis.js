const { Redis } = require('@upstash/redis');
require('dotenv').config();

// Configurar la conexion con Redis mediante Upstash
const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN
});

module.exports = redis;