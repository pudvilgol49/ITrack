require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const ipoRoutes = require('./routes/ipoRoutes');
const newsRoutes = require('./routes/newsRoutes');
const marketRoutes = require('./routes/market');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/ipos', ipoRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/market', marketRoutes);

// Health check
app.get('/', (req, res) => res.send('ITrack API is running...'));

// DB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/itrack')
  .then(() => {
    console.log('✅ MongoDB Connected');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => console.error('❌ DB Connection Error:', err));
