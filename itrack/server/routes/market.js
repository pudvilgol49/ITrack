const express = require('express');
const router = express.Router();
const axios = require('axios');

const API_KEY = process.env.MARKET_API_KEY;
const BASE_URL = 'https://www.alphavantage.co/query';

// Professional Mock Data for Fallback
const MOCK_DATA = {
  nifty: [
    { date: '03-26', price: 21950 },
    { date: '03-27', price: 22120 },
    { date: '03-28', price: 22320 },
    { date: '03-29', price: 22450 },
    { date: '03-30', price: 22380 },
    { date: '03-31', price: 22510 },
    { date: '04-01', price: 22600 }
  ],
  sensex: [
    { date: '03-26', price: 72400 },
    { date: '03-27', price: 72950 },
    { date: '03-28', price: 73200 },
    { date: '03-29', price: 73500 },
    { date: '03-30', price: 73400 },
    { date: '03-31', price: 73800 },
    { date: '04-01', price: 74100 }
  ]
};

// Helper to fetch and format Alpha Vantage Time Series
const fetchSeries = async (symbol) => {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        function: 'TIME_SERIES_DAILY',
        symbol: symbol,
        apikey: API_KEY
      }
    });

    const data = response.data['Time Series (Daily)'];
    if (!data) return null;

    return Object.entries(data)
      .slice(0, 7) // Last 7 days
      .map(([date, values]) => ({
        date: date.slice(5), // MM-DD
        price: parseFloat(values['4. close'])
      }))
      .reverse();
  } catch (error) {
    console.error(`Error fetching ${symbol}:`, error.message);
    return null;
  }
};

// GET /api/market/indices
router.get('/indices', async (req, res) => {
  try {
    if (!API_KEY || API_KEY === 'your_key_here') {
      return res.json(MOCK_DATA);
    }

    const [nifty, sensex] = await Promise.all([
      fetchSeries('NSEI'),
      fetchSeries('BSESN')
    ]);

    res.json({
      nifty: nifty || MOCK_DATA.nifty,
      sensex: sensex || MOCK_DATA.sensex
    });
  } catch (error) {
    res.json(MOCK_DATA);
  }
});

// GET /api/market/trending
router.get('/trending', async (req, res) => {
  res.json([
    { symbol: 'RELIANCE', price: 2980.45, change: 1.2, status: 'up', reason: 'Heavy Volume', volume: '2.4M' },
    { symbol: 'TATA MOTORS', price: 920.15, change: -0.8, status: 'down', reason: 'Profit Booking', volume: '1.1M' },
    { symbol: 'HDFC BANK', price: 1512.30, change: 1.1, status: 'up', reason: '52W High Break', volume: '3.8M' },
    { symbol: 'ZOMATO', price: 182.10, change: 4.5, status: 'up', reason: 'Bullish Momentum', volume: '12M' },
    { symbol: 'PAYTM', price: 405.60, change: -2.3, status: 'down', reason: 'Consolidation', volume: '1.5M' },
    { symbol: 'ADANI ENT', price: 3120.45, change: 0.9, status: 'up', reason: 'Institutional Buy', volume: '0.8M' }
  ]);
});

module.exports = router;
