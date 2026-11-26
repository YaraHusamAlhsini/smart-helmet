
require('dotenv').config();

const express = require('express');
const aiRoutes = require('./routes/ai.routes');
const authRoutes = require('./routes/auth.routes');

const app = express();

app.use(express.json());

// AI Routes
app.use('/api/ai', aiRoutes);

// Authentication Routes
app.use('/api/auth', authRoutes);

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`AI Server is running on port ${PORT}`);
});
