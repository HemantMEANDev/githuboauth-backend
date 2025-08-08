require('dotenv').config({debug:true});
const express = require('express');
const router = require('./routes/router');
const userRouter = require('./routes/user-router');
const isAuthenticated = require('./middleware/isAuthenticated');
const cors = require('cors');
const mongoose = require('mongoose');
const session = require('express-session');

const app = express();
const PORT = 3000;

// MongoDB Connection
mongoose.connect(process.env.DATABASE_URL)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Middleware
app.use(express.json());

app.use(cors({
  origin: 'http://localhost:4200', 
  credentials: true
}));

// Routes
app.use("/api/v1", router);

// Example protected route
app.get('/api/v1/protected', isAuthenticated, (req, res) => {
  res.json({ message: 'You are authenticated', user: req.user });
});

// Root route
app.get('/', (req, res) => {
  res.send('API is running');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
