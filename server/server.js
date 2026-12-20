
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Basic welcome route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'AlumniConnect backend is running!',
  });
});

// Health check route
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    service: 'AlumniConnect API',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`AlumniConnect backend running at http://localhost:${PORT}`);
});
