const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env from server directory
dotenv.config({ path: path.join(__dirname, '.env') });

const Ipo = require('./models/Ipo');
const News = require('./models/News');

const OPEN_IPOS = [
  {
    id: "emiac-tech",
    name: "Emiac Technologies Ltd.",
    sector: "Technology / IT",
    sectorKey: "tech",
    type: "sme",
    exchange: "nse",
    status: "open",
    priceRange: "₹93–₹98",
    offerPrice: 98,
    lotSize: "1200",
    issueSize: "₹31.75 Cr",
    minInvestment: "₹1,17,600",
    subscriptionDates: "Mar 27 – Apr 08, 2026",
    gmp: 45,
    gmpPct: 46,
    subscriptionRate: 5.2,
    marketCap: 156,
    desc: "Emiac Technologies is a digital market and content solutions company providing specialized services to global clients across various industries."
  },
  {
    id: "safety-controls",
    name: "Safety Controls & Devices Ltd.",
    sector: "Manufacturing",
    sectorKey: "logistics",
    type: "sme",
    exchange: "bse",
    status: "upcoming",
    priceRange: "₹75–₹80",
    offerPrice: 80,
    lotSize: "1600",
    issueSize: "₹48.00 Cr",
    minInvestment: "₹1,28,000",
    subscriptionDates: "Apr 06 – Apr 08, 2026",
    gmp: 12,
    gmpPct: 15,
    subscriptionRate: 1.8,
    marketCap: 210,
    desc: "Safety Controls & Devices specializes in fire safety equipment and industrial electronic security systems for commercial and residential sectors."
  },
  {
    id: "propshare-celestia",
    name: "Propshare Celestia (REIT)",
    sector: "Real Estate (REIT)",
    sectorKey: "consumer",
    type: "mainboard",
    exchange: "nse",
    status: "upcoming",
    priceRange: "₹10,00,000",
    offerPrice: 1000000,
    lotSize: "1",
    issueSize: "₹244.65 Cr",
    minInvestment: "₹10,00,000",
    subscriptionDates: "Apr 10 – Apr 16, 2026",
    gmp: 0,
    gmpPct: 0,
    subscriptionRate: 0.5,
    marketCap: 1244,
    desc: "Property Share Investment Trust (Propshare Celestia) is a grade-A commercial real estate REIT offering investors fractional ownership in premium office spaces."
  }
];

const LISTED_IPOS = [
  {
    id: "powerica-ltd",
    name: "Powerica Limited",
    sector: "Engineering & Energy",
    sectorKey: "energy",
    exchange: "nse",
    type: "mainboard",
    status: "listed",
    listDate: "Apr 02, 2026",
    offerPrice: 650,
    priceRange: "₹610–₹650",
    listPrice: 812,
    gain: 24.9,
    lotSize: "22",
    issueSize: "₹1,200 Cr",
    minInvestment: "₹14,300",
    subscriptionRate: 12.4,
    marketCap: 4500,
    desc: "Powerica is a leading manufacturer of diesel generating sets and a major player in the renewable energy sector (wind power)."
  },
  {
    id: "sai-parenterals",
    name: "Sai Parenterals Ltd.",
    sector: "Pharmaceuticals",
    sectorKey: "healthcare",
    exchange: "bse",
    type: "sme",
    status: "listed",
    listDate: "Apr 02, 2026",
    offerPrice: 110,
    priceRange: "₹105–₹110",
    listPrice: 165,
    gain: 50.0,
    lotSize: "1200",
    issueSize: "₹45.50 Cr",
    minInvestment: "₹1,32,000",
    subscriptionRate: 45.2,
    marketCap: 180,
    desc: "Sai Parenterals is a pharmaceutical company focused on the manufacture of sterile liquid and dry powder injectables."
  },
  {
    id: "krystal-integrated",
    name: "Krystal Integrated Services",
    sector: "Facility Management",
    sectorKey: "consumer",
    exchange: "nse",
    type: "mainboard",
    status: "listed",
    listDate: "Mar 20, 2026",
    offerPrice: 715,
    priceRange: "₹680–₹715",
    listPrice: 780,
    gain: 9.1,
    lotSize: "20",
    issueSize: "₹300.13 Cr",
    minInvestment: "₹14,300",
    subscriptionRate: 8.6,
    marketCap: 2800,
    desc: "Krystal Integrated provides facility management, security, and staffing solutions to healthcare, education, and public sectors."
  },
  {
    id: "avp-infracon",
    name: "AVP Infracon Limited",
    sector: "Infrastructure",
    sectorKey: "logistics",
    exchange: "nse",
    type: "sme",
    status: "listed",
    listDate: "Mar 13, 2026",
    offerPrice: 75,
    priceRange: "₹71–₹75",
    listPrice: 79,
    gain: 5.3,
    lotSize: "1600",
    issueSize: "₹52.34 Cr",
    minInvestment: "₹1,20,000",
    subscriptionRate: 15.1,
    marketCap: 140,
    desc: "AVP Infracon is an infrastructure development company specializing in road construction and civil engineering projects."
  }
];

const NEWS = [
  { title: "Nifty 50 hits record high as IPO market heat increases", time: "2 hours ago" },
  { title: "Propshare REIT: What investors need to know about fractional ownership", time: "5 hours ago" },
  { title: "SME IPOs continue to deliver massive listing gains in 2026", time: "1 day ago" },
  { title: "RBI keeps repo rates steady, providing boost to realty stocks", time: "2 days ago" }
];

async function seed() {
  try {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI not found in env');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Ipo.deleteMany({});
    await News.deleteMany({});

    await Ipo.insertMany([...OPEN_IPOS, ...LISTED_IPOS]);
    await News.insertMany(NEWS);

    console.log('Database Seeded with RICH Market Intelligence Data! ✅');
    process.exit();
  } catch (err) {
    console.error('Seeder Error:', err.message);
    process.exit(1);
  }
}

seed();
