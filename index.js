const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { sequelize } = require('./models');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── API Routes ──────────────────────────────────────────
app.use('/api', apiRoutes);

// ─── Health Check ────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Crypto C2C Exchange API is running',
        timestamp: new Date().toISOString(),
    });
});

// ─── Start Server ────────────────────────────────────────
async function start() {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connection established');

        await sequelize.sync();
        console.log('✅ Database synced (all tables ready)');

        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('❌ Unable to start server:', error);
        process.exit(1);
    }
}

start();
