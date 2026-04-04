# ![ITrack Logo](./itrack_logo_1775297269362.png)
# ITrack - Full-Stack Investment Tracking Dashboard

ITrack is a modern, professional, and high-performance investment tracking platform designed to provide real-time insights into market trends, IPOs, and financial news. It combines a sleek React-based frontend with a robust Node.js/Express backend to deliver a seamless data-driven experience.

## 🚀 Key Features

- **Real-time IPO Tracking**: Monitor upcoming and active IPOs with detailed information.
- **Market News Aggregator**: Stay updated with the latest financial news scraped and fetched from top sources.
- **Interactive Data Visualizations**: Beautifully rendered charts (using Recharts) to analyze market sectors and performance.
- **Clean & Responsive UI**: A premium Dashboard built with modern React patterns and TailwindCSS-inspired styling.
- **RESTful API**: A well-structured backend API for managing investment data.

## 🛠️ Technology Stack

### Frontend
- **Framework**: [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Styling**: Vanilla CSS (with modern flex/grid layouts)
- **Charts**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) (using Mongoose)
- **Utilities**: Axios, Cheerio (for news data collection), Dotenv

## 📁 Project Structure

```text
itrack/
â”œâ”€â”€ client/               # Frontend (React + Vite)
â”‚   â”œâ”€â”€ src/               # Application source code
â”‚   â””â”€â”€ public/            # Static assets
â”œâ”€â”€ server/               # Backend (Node.js + Express)
â”‚   â”œâ”€â”€ models/            # Mongoose schemas (Ipo, News, etc.)
â”‚   â”œâ”€â”€ routes/            # API endpoint definitions
â”‚   â””â”€â”€ index.js           # Server entry point
â””â”€â”€ README.md             # Project documentation
```

## 🏁 Getting Started

### Prerequisites

- Node.js (v16+ recommended)
- MongoDB (Local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd itrack
   ```

2. **Backend Setup**:
   ```bash
   cd server
   npm install
   ```
   - Create a `.env` file in the `server` directory (based on `.env.example`).
   - Configure your `MONGODB_URI` and `PORT`.
   ```bash
   npm run dev  # Starts the server with nodemon
   ```

3. **Frontend Setup**:
   ```bash
   cd ../client
   npm install
   npm run dev  # Starts the Vite development server
   ```

## 📡 API Endpoints

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/ipos` | GET | Fetch list of tracked IPOs |
| `/api/news` | GET | Fetch latest market news |
| `/api/market` | GET | Fetch market performance data |

## 🤝 Contributing

Contributions are welcome! If you'd like to improve ITrack, please follow these steps:
1. Fork the repo.
2. Create a feature branch.
3. Commit your changes.
4. Open a Pull Request.

---

*Designed and Developed for professional Portfolio presentation.*
