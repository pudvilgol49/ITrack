import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, BarChart, Bar, Cell, PieChart, Pie, Legend, Sector, ScatterChart, Scatter, ZAxis
} from 'recharts';

// ─── HELPERS ─────────────────────────────────────────────────
const CHART_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

const AVATARS_COLORS = [
  '#3B82F6','#10B981','#F59E0B','#8B5CF6','#EF4444',
  '#06B6D4','#EC4899','#14B8A6','#F97316','#6366F1'
];

function avatarColor(name) {
  if (!name) return AVATARS_COLORS[0];
  let h = 0; for (let c of name) h = (h * 31 + c.charCodeAt(0)) % AVATARS_COLORS.length;
  return AVATARS_COLORS[h];
}

function initials(name) {
  if (!name) return '??';
  return name.split(' ').slice(0, 2).map(w => w ? w[0] : '').join('').toUpperCase();
}

// ─── PROFESSIONAL ICONS ──────────────────────────────────────
const Icons = {
  Logo: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
    </svg>
  ),
  Trend: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>
    </svg>
  ),
  Pulse: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </svg>
  ),
  Matrix: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/>
    </svg>
  ),
  Roadmap: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  Diamond: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3h12l4 6-10 12L2 9z"/><path d="M11 3L8 9l3 12"/><path d="M13 3l3 9-3 12"/><path d="M2 9h20"/>
    </svg>
  ),
  Search: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  ArrowUp: () => (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="18 15 12 9 6 15"/>
    </svg>
  ),
  ArrowDown: () => (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  )
};

const PremiumTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-tooltip">
        <div className="tooltip-header">{label || payload[0].payload.name}</div>
        <div className="tooltip-body">
          {payload.map((p, i) => (
            <div key={i} className="tooltip-row">
              <span className="dot" style={{ background: p.color || p.primaryFill || p.fill }}></span>
              <span className="label">{p.name}:</span>
              <span className="value">{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}{p.unit || ''}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const App = () => {
  // ─── STATE ───────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('dashboard');
  const [ipos, setIpos] = useState([]);
  const [news, setNews] = useState([]);
  const [marketData, setMarketData] = useState({ nifty: [], sensex: [] });
  const [trendingStocks, setTrendingStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  
  const [filters, setFilters] = useState({
    exchange: 'all',
    type: 'all',
    sector: 'all',
    search: '',
  });

  const [tableState, setTableState] = useState({
    page: 1,
    pageSize: 5,
    search: '',
  });

  const [selectedIpo, setSelectedIpo] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [refreshing, setRefreshing] = useState(false);

  // Profile State with Local Persistence
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('itrack_profile');
    return saved ? JSON.parse(saved) : {
      name: 'Alpha Investor',
      email: 'investor@itrack.ai',
      avatar: '#3B82F6',
      capacity: '2-10L',
      risk: 'Moderate',
      sectors: ['Tech', 'Fintech']
    };
  });

  useEffect(() => {
    localStorage.setItem('itrack_profile', JSON.stringify(profile));
  }, [profile]);

  // ─── FETCHING ────────────────────────────────────────────────
  const fetchData = async () => {
    try {
      const [iposRes, newsRes, marketRes, trendingRes] = await Promise.all([
        fetch('/api/ipos'),
        fetch('/api/news'),
        fetch('/api/market/indices'),
        fetch('/api/market/trending')
      ]);
      const rawIpos = await iposRes.json();
      setIpos(Array.isArray(rawIpos) ? rawIpos : (rawIpos.value || rawIpos.data || []));
      
      const rawNews = await newsRes.json();
      setNews(Array.isArray(rawNews) ? rawNews : (rawNews.value || rawNews.data || []));
      
      const rawMarket = await marketRes.json();
      setMarketData(rawMarket.value || rawMarket.data || rawMarket);
      
      const rawTrending = await trendingRes.json();
      setTrendingStocks(Array.isArray(rawTrending) ? rawTrending : (rawTrending.value || rawTrending.data || []));
      
      setLoading(false);
    } catch (err) {
      console.error('Fetch error:', err);
      showToast('❌ Error loading data', 'error');
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters.type, filters.status]);

  // ─── ACTIONS ─────────────────────────────────────────────────
  const showToast = (message, type = '') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
    showToast('Market intelligence updated', 'success');
    setTimeout(() => setRefreshing(false), 800);
  };

  const onPieEnter = (_, index) => setActiveIndex(index);

  const openModal = (ipo) => {
    setSelectedIpo(ipo);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setSelectedIpo(null);
    document.body.style.overflow = '';
  };

  const applyNow = (ipo, e) => {
    if (e) e.stopPropagation();
    showToast(`Redirecting to portal for ${ipo.name}…`, 'success');
    const applyUrl = ipo.exchange === 'nse' 
      ? 'https://www.nseindia.com/market-data/ipo-tracker' 
      : 'https://www.bseindia.com/markets/PublicIssues/IPOIssues_new.aspx';
    window.open(applyUrl, '_blank');
    closeModal();
  };

  // ─── DATA PROCESSING ─────────────────────────────────────────
  const filteredOpen = ipos.filter(ipo => {
    if (ipo.status !== 'open') return false;
    if (filters.exchange !== 'all' && ipo.exchange !== filters.exchange) return false;
    if (filters.type !== 'all' && ipo.type !== filters.type) return false;
    if (filters.sector !== 'all' && ipo.sectorKey !== filters.sector) return false;
    if (filters.search && !ipo.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const filteredListed = ipos.filter(ipo => {
    if (ipo.status !== 'listed') return false;
    if (filters.exchange !== 'all' && ipo.exchange !== filters.exchange) return false;
    if (filters.type !== 'all' && ipo.type !== filters.type) return false;
    if (filters.sector !== 'all' && ipo.sectorKey !== filters.sector) return false;
    if (tableState.search && !ipo.name.toLowerCase().includes(tableState.search.toLowerCase())) return false;
    return true;
  });

  const upcomingIpos = ipos.filter(ipo => ipo.status === 'upcoming');

  // Sector Analytics
  const sectorCounts = ipos.reduce((acc, ipo) => {
    const s = ipo.sector || 'Others';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});
  const sectorData = Object.entries(sectorCounts).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);

  // Type Analytics
  const typeCounts = ipos.reduce((acc, ipo) => {
    const t = ipo.type === 'sme' ? 'SME' : 'Mainboard';
    acc[t] = (acc[t] || 0) + 1;
    return acc;
  }, {});
  const typeData = Object.entries(typeCounts).map(([name, value]) => ({ name, value }));

  // Scatter Data
  const scatterData = ipos.filter(i => i.status === 'listed').map(i => ({
    name: i.name,
    gain: i.gain,
    subs: i.subscriptionRate || 0,
    mcap: i.marketCap || 0
  }));

  // Pagination
  const pages = Math.max(1, Math.ceil(filteredListed.length / tableState.pageSize));
  const currentPageIpos = filteredListed.slice((tableState.page - 1) * tableState.pageSize, tableState.page * tableState.pageSize);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a href="#" className="logo" onClick={() => setActiveTab('dashboard')}>
            <div className="logo-icon" style={{ background: 'var(--blue)' }}>
              <Icons.Logo />
            </div>
            <span className="logo-text">ITrack</span>
          </a>

          <div className="search-wrapper">
            <span className="search-icon"><Icons.Search /></span>
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search Intelligence..." 
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>

          <nav className="main-nav">
            <a href="#" className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>Dashboard</a>
            <a href="#" className={`nav-link ${activeTab === 'markets' ? 'active' : ''}`} onClick={() => setActiveTab('markets')}>Markets</a>
            <a href="#" className={`nav-link ${activeTab === 'analysis' ? 'active' : ''}`} onClick={() => setActiveTab('analysis')}>Analysis</a>
          </nav>

          <div className="header-actions">
            <button className="icon-btn" onClick={handleRefresh} title="Refresh Data">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: refreshing ? 'spin 1s linear' : 'none' }}>
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>
              </svg>
            </button>
            <button 
              className="avatar-btn" 
              style={{ background: profile.avatar }} 
              onClick={() => setActiveTab('profile')}
              title="View Profile"
            >
              {initials(profile.name)}
            </button>
          </div>
        </div>
      </header>

      <main className="main-layout">
        <div className="content-area">
          
          {/* DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <>
              <section className="stats-header">
                <div className="section-title">
                  <h2 style={{ fontSize: '20px', fontWeight: '800' }}>Market Overlook</h2>
                  <p className="td-sub">Professional portfolio intelligence for the IPO ecosystem</p>
                </div>
              </section>

              <section className="stats-row">
                <div className="stat-card">
                  <div className="stat-top"><span className="stat-label">Active Issues</span><span className="stat-badge badge-green">LIVE</span></div>
                  <div className="stat-value">{ipos.filter(i => i.status === 'open').length}</div>
                  <div className="stat-sub">Currently open for subscription</div>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span className="stat-label">Listed Projects</span><span className="stat-badge badge-green">+14%</span></div>
                  <div className="stat-value">{ipos.filter(i => i.status === 'listed').length}</div>
                  <div className="stat-sub">30-day performance snapshot</div>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span className="stat-label">Market Pulse</span><span className="stat-badge badge-amber">Bullish</span></div>
                  <div className="stat-value">High</div>
                  <div className="stat-sub">ITrack sentiment index</div>
                </div>
              </section>

              <div className="filter-bar">
                <div className="filter-group">
                  <label className="filter-label">Exchange</label>
                  <div className="filter-chips">
                    {['all', 'nse', 'bse'].map(ex => (
                      <button key={ex} className={`chip ${filters.exchange === ex ? 'chip-active' : ''}`} onClick={() => setFilters({...filters, exchange: ex})}>{ex.toUpperCase()}</button>
                    ))}
                  </div>
                </div>
                <div className="filter-group">
                  <label className="filter-label">Segment</label>
                  <div className="filter-chips">
                    {['all', 'mainboard', 'sme'].map(t => (
                      <button key={t} className={`chip ${filters.type === t ? 'chip-active' : ''}`} onClick={() => setFilters({...filters, type: t})}>{t.toUpperCase()}</button>
                    ))}
                  </div>
                </div>
              </div>

              <section className="section">
                <div className="section-header"><div className="section-title"><div className="module-icon" style={{ background: 'transparent' }}><Icons.Diamond /></div><h2>Open IPOs</h2></div></div>
                <div className="ipo-grid">
                  {filteredOpen.map((ipo, i) => (
                    <div key={ipo.id} className="ipo-card" onClick={() => openModal(ipo)} style={{ animationDelay: `${i * 0.05}s` }}>
                      <div className="ipo-card-top">
                        <div className="ipo-avatar-wrap">
                          <div className="ipo-avatar" style={{ background: avatarColor(ipo.name) }}>{initials(ipo.name)}</div>
                          <div><div className="ipo-name">{ipo.name}</div><div className="ipo-sub">{ipo.sector}</div></div>
                        </div>
                        <span className="status-badge status-open">OPEN</span>
                      </div>
                      <div className="ipo-meta">
                        <div className="ipo-meta-item"><div className="ipo-meta-label">Entry Price</div><div className="ipo-meta-val">{ipo.priceRange}</div></div>
                        <div className="ipo-meta-item"><div className="ipo-meta-label">Allocation</div><div className="ipo-meta-val">{ipo.lotSize} Qty</div></div>
                      </div>
                      <div className="ipo-footer">
                        <div className="gmp gmp-pos">{ipo.gmpPct > 0 ? `+${ipo.gmpPct}% Prem.` : 'TBD'}</div>
                        <button className="apply-btn" onClick={(e) => applyNow(ipo, e)}>Analyze</button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="section">
                <div className="section-header">
                  <div className="section-title"><div className="module-icon" style={{ background: 'transparent' }}><Icons.Roadmap /></div><h2>Listing History</h2></div>
                  <div style={{ marginLeft: 'auto' }}>
                    <input 
                      type="text" 
                      className="search-input" 
                      placeholder="Filter history..." 
                      style={{ height: '32px', width: '200px', fontSize: '12px' }}
                      value={tableState.search}
                      onChange={(e) => setTableState({ ...tableState, search: e.target.value, page: 1 })}
                    />
                  </div>
                </div>
                <div className="table-wrapper">
                  <table className="ipo-table">
                    <thead><tr><th>Company</th><th>Listing</th><th>Offer</th><th>Current</th><th>Direct Gain</th></tr></thead>
                    <tbody>
                      {currentPageIpos.map(ipo => (
                        <tr key={ipo.id} onClick={() => openModal(ipo)} style={{ cursor: 'pointer' }}>
                          <td><div className="td-company">{ipo.name || 'Unknown'}</div><div className="td-sub">{(ipo.exchange || '').toUpperCase()} • {ipo.type || 'N/A'}</div></td>
                          <td className="td-mono">{ipo.listDate || 'TBD'}</td>
                          <td className="td-mono">₹{ipo.offerPrice || '0'}</td>
                          <td className="td-mono">₹{ipo.listPrice || '0'}</td>
                          <td className={(ipo.gain || 0) >= 0 ? 'td-gain-pos' : 'td-gain-neg'}>{(ipo.gain || 0) >= 0 ? '+' : ''}{ipo.gain || 0}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* MARKETS TAB */}
          {activeTab === 'markets' && (
            <div className="fade-in">
              <section className="section">
                <div className="section-header"><div className="section-title"><div className="module-icon" style={{ background: 'transparent' }}><Icons.Trend /></div><h2>Market Indices</h2></div></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                   {/* NIfty 50 */}
                   <div className="stat-card" style={{ height: '320px' }}>
                    <div className="stat-label">NIFTY 50</div>
                    <div className="stat-value" style={{ fontSize: '24px' }}>22,600 <span style={{ fontSize: '14px', color: '#10B981' }}>+0.85%</span></div>
                    <div style={{ height: '200px', marginTop: '20px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={marketData.nifty}>
                          <defs>
                            <linearGradient id="colorNifty" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                          <XAxis dataKey="date" hide />
                          <Tooltip content={<PremiumTooltip />} />
                          <Area type="monotone" dataKey="price" stroke="#3B82F6" fillOpacity={1} fill="url(#colorNifty)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  {/* Sensex */}
                  <div className="stat-card" style={{ height: '320px' }}>
                    <div className="stat-label">SENSEX</div>
                    <div className="stat-value" style={{ fontSize: '24px' }}>74,100 <span style={{ fontSize: '14px', color: '#10B981' }}>+0.72%</span></div>
                    <div style={{ height: '200px', marginTop: '20px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={marketData.sensex}>
                          <defs>
                            <linearGradient id="colorSensex" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                          <XAxis dataKey="date" hide />
                          <Tooltip content={<PremiumTooltip />} />
                          <Area type="monotone" dataKey="price" stroke="#10B981" fillOpacity={1} fill="url(#colorSensex)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </section>

              <section className="section">
                <div className="section-header"><div className="section-title"><div className="module-icon" style={{ background: 'transparent' }}><Icons.Pulse /></div><h2>Trending Alpha Stocks</h2></div></div>
                <div className="ipo-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                  {trendingStocks.map(stock => (
                    <div key={stock.symbol} className="stat-card" style={{ padding: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div className="stat-label" style={{ fontWeight: '800', color: '#F1F5F9' }}>{stock.symbol}</div>
                          <div className="stat-value" style={{ fontSize: '20px', margin: '4px 0' }}>₹{stock.price} <span className={stock.status === 'up' ? 'td-gain-pos' : 'td-gain-neg'} style={{ fontSize: '12px' }}>{stock.status === 'up' ? '▲' : '▼'}{Math.abs(stock.change)}%</span></div>
                        </div>
                        <span className="status-badge" style={{ background: 'rgba(59,130,246,0.1)', color: '#3B82F6', fontSize: '10px' }}>{stock.reason}</span>
                      </div>
                      <div className="td-sub" style={{ fontSize: '11px', marginTop: '10px' }}>Volume: {stock.volume}</div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ANALYSIS TAB */}
          {activeTab === 'analysis' && (
            <div className="fade-in">
              <section className="section">
                <div className="section-header">
                  <div className="section-title"><div className="module-icon" style={{ background: 'transparent' }}><Icons.Diamond /></div><h2>IPO Intelligence Dashboard</h2></div>
                </div>
                
                <div className="analysis-grid">
                  {/* GMP TREND MODULE */}
                  <div className="glass-card">
                    <div className="module-header">
                      <div className="module-title">
                        <div className="module-icon"><Icons.Trend /></div>
                        <span>Grey Market Premium (GMP) Trend</span>
                      </div>
                      <span className="badge-green">+42.5% Expectation</span>
                    </div>
                    <div style={{ height: '200px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={[
                          { date: 'T-7', gmp: 45 }, { date: 'T-6', gmp: 52 }, 
                          { date: 'T-5', gmp: 48 }, { date: 'T-4', gmp: 65 }, 
                          { date: 'T-3', gmp: 72 }, { date: 'T-2', gmp: 68 }, { date: 'T-1', gmp: 85 }
                        ]}>
                          <defs>
                            <linearGradient id="gmpGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                          <XAxis dataKey="date" fontSize={11} stroke="#64748B" />
                          <YAxis fontSize={11} stroke="#64748B" unit="₹" />
                          <Tooltip content={<PremiumTooltip />} />
                          <Area type="monotone" dataKey="gmp" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#gmpGradient)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="td-sub" style={{ marginTop: '12px', textAlign: 'center' }}>Projected listing gain based on current unofficial market sentiment.</div>
                  </div>

                  {/* SUBSCRIPTION METER */}
                  <div className="glass-card">
                    <div className="module-header">
                      <div className="module-title">
                        <div className="module-icon"><Icons.Pulse /></div>
                        <span>Real-time Subscription Pulse</span>
                      </div>
                      <span className="badge-amber">Subscription Closing Soon</span>
                    </div>
                    <div className="sub-meter-container">
                      {[
                        { label: 'Retail', val: 12.4, color: '#10B981' },
                        { label: 'QIB', val: 4.2, color: '#3B82F6' },
                        { label: 'HNI/NII', val: 8.9, color: '#F59E0B' }
                      ].map((item, idx) => (
                        <div key={idx} className="sub-meter-item">
                          <div className="ring-wrap" title={`${item.val}x Subscribed`}>
                            <svg className="ring-svg" width="80" height="80">
                              <circle className="ring-bg" cx="40" cy="40" r="34" />
                              <circle 
                                className="ring-fill" cx="40" cy="40" r="34" 
                                style={{ stroke: item.color, strokeDasharray: `${item.val * 10}, 213` }} 
                              />
                            </svg>
                            <div className="ring-text">{item.val}x</div>
                          </div>
                          <span className="sub-label">{item.label}</span>
                        </div>
                      ))}
                    </div>
                    <div className="td-sub" style={{ marginTop: '16px', textAlign: 'center' }}>Demand intensity tracking across major investor categories.</div>
                  </div>

                  {/* PEER MATRIX */}
                  <div className="glass-card" style={{ gridColumn: 'span 2' }}>
                    <div className="module-header">
                      <div className="module-title">
                        <div className="module-icon"><Icons.Matrix /></div>
                        <span>Competitive Peer Matrix (Screener View)</span>
                      </div>
                    </div>
                    <table className="matrix-table">
                      <thead>
                        <tr>
                          <th>Company Name</th>
                          <th>P/E Ratio</th>
                          <th>ROE (%)</th>
                          <th>Net Profit Margin</th>
                          <th>Market Cap</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { name: 'Current IPO (Target)', pe: '24.2', roe: '18.4', margin: '12.5%', cap: '₹2,400 Cr', current: true },
                          { name: 'Zomato Ltd.', pe: '88.1', roe: '4.2', margin: '3.1%', cap: '₹1.5L Cr' },
                          { name: 'Info Edge', pe: '42.5', roe: '14.8', margin: '15.2%', cap: '₹62K Cr' },
                          { name: 'Indiamart', pe: '31.2', roe: '22.1', margin: '24.8%', cap: '₹18K Cr' }
                        ].map((row, i) => (
                          <tr key={i} className="matrix-row" style={row.current ? { borderLeft: '3px solid #3B82F6' } : {}}>
                            <td><span className="matrix-name">{row.name}</span></td>
                            <td><span className="matrix-val">{row.pe}</span></td>
                            <td><span className="matrix-val">{row.roe}</span></td>
                            <td><span className="matrix-val">{row.margin}</span></td>
                            <td><span className="matrix-val">{row.cap}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* ROADMAP / TIMELINE */}
                  <div className="glass-card" style={{ gridColumn: 'span 2' }}>
                    <div className="module-header">
                      <div className="module-title">
                        <div className="module-icon"><Icons.Roadmap /></div>
                        <span>Final Issue Roadmap</span>
                      </div>
                    </div>
                    <div className="roadmap-container">
                      <div className="roadmap-line"></div>
                      <div className="roadmap-progress" style={{ width: '40%' }}></div>
                      {[
                        { label: 'Issue Opens', date: 'Apr 12', active: true },
                        { label: 'Issue Closes', date: 'Apr 16', active: true },
                        { label: 'Allotment', date: 'Apr 21', active: false },
                        { label: 'Refunds', date: 'Apr 22', active: false },
                        { label: 'Listing', date: 'Apr 24', active: false }
                      ].map((step, idx) => (
                        <div key={idx} className={`roadmap-step ${step.active ? 'step-active' : ''}`}>
                          <div className="step-label">{step.label}</div>
                          <div className="step-dot"></div>
                          <div className="step-date">{step.date}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="fade-in">
              <section className="section">
                <div className="section-header">
                  <div className="section-title"><div className="module-icon" style={{ background: 'transparent' }}><Icons.Diamond /></div><h2>User Profile & Personalization</h2></div>
                </div>

                <div className="profile-grid">
                  <aside className="profile-sidebar">
                    <div className="glass-card profile-hero">
                      <div className="large-avatar" style={{ background: profile.avatar }}>
                        {initials(profile.name)}
                        <div className="edit-avatar-hint" onClick={() => {
                          const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
                          const next = colors[(colors.indexOf(profile.avatar) + 1) % colors.length];
                          setProfile({...profile, avatar: next});
                        }}>🎨</div>
                      </div>
                      <h2 style={{ marginBottom: '4px' }}>{profile.name}</h2>
                      <p className="td-sub">{profile.email}</p>
                    </div>

                    <div className="glass-card" style={{ padding: '20px' }}>
                      <div className="stat-label" style={{ marginBottom: '12px' }}>Personalization Status</div>
                      <div className="td-gain-pos" style={{ fontSize: '12px', fontWeight: '600' }}>Active & Synced</div>
                      <div className="td-sub" style={{ marginTop: '8px' }}>Your preferences are being used to curate upcoming IPO opportunities.</div>
                    </div>
                  </aside>

                  <main className="form-section">
                    <div className="glass-card settings-group">
                      <h3 style={{ fontSize: '14px', marginBottom: '8px' }}>Personal Information</h3>
                      <div className="form-row">
                        <div className="form-field">
                          <label className="input-label">Full Name</label>
                          <input 
                            type="text" className="modern-input" value={profile.name} 
                            onChange={(e) => setProfile({...profile, name: e.target.value})} 
                          />
                        </div>
                        <div className="form-field">
                          <label className="input-label">Email Address</label>
                          <input 
                            type="email" className="modern-input" value={profile.email} 
                            onChange={(e) => setProfile({...profile, email: e.target.value})} 
                          />
                        </div>
                      </div>
                    </div>

                    <div className="glass-card settings-group">
                      <h3 style={{ fontSize: '14px', marginBottom: '8px' }}>Investment Personalizer</h3>
                      <div className="form-row">
                        <div className="form-field">
                          <label className="input-label">Investment Capacity</label>
                          <select 
                            className="modern-select" value={profile.capacity}
                            onChange={(e) => setProfile({...profile, capacity: e.target.value})}
                          >
                            <option value="&lt;2L">Retail (&lt; ₹2 Lakhs)</option>
                            <option value="2-10L">HNI (₹2 - ₹10 Lakhs)</option>
                            <option value="&gt;10L">Institutional (&gt; ₹10 Lakhs)</option>
                          </select>
                        </div>
                        <div className="form-field">
                          <label className="input-label">Risk Appetite</label>
                          <select 
                            className="modern-select" value={profile.risk}
                            onChange={(e) => setProfile({...profile, risk: e.target.value})}
                          >
                            <option value="Conservative">Conservative (Fixed Returns)</option>
                            <option value="Moderate">Moderate (Listing Gains)</option>
                            <option value="Aggressive">Aggressive (Long Term)</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-field" style={{ marginTop: '8px' }}>
                        <label className="input-label">Preferred IPO Sectors</label>
                        <div className="interest-chips">
                          {['Tech', 'Fintech', 'Pharma', 'Energy', 'Consumer', 'Auto'].map(sec => (
                            <button 
                              key={sec} 
                              className={`interest-chip ${profile.sectors.includes(sec) ? 'active' : ''}`}
                              onClick={() => {
                                const newSectors = profile.sectors.includes(sec) 
                                  ? profile.sectors.filter(s => s !== sec)
                                  : [...profile.sectors, sec];
                                setProfile({...profile, sectors: newSectors});
                              }}
                            >
                              {sec}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <button className="save-profile-btn" onClick={() => {
                      showToast('Profile Updated Successfully!', 'success');
                    }}>Update Intelligence Profile</button>
                  </main>
                </div>
              </section>
            </div>
          )}
        </div>

        <aside className="sidebar">
          <div className="sidebar-card">
            <div className="sidebar-card-header"><div className="module-icon" style={{ background: 'transparent', width: '20px', height: '20px' }}><Icons.Roadmap /></div><h3>Pipeline</h3></div>
            <div className="upcoming-list">
              {upcomingIpos.map(ipo => (
                <div key={ipo.id} className="upcoming-item" onClick={() => openModal(ipo)} style={{ cursor: 'pointer' }}>
                  <div className="upcoming-date">{ipo.subscriptionDates}</div>
                  <div className="upcoming-name">{ipo.name}</div>
                  <div className="upcoming-tags">
                    <span className={`upcoming-tag type-${ipo.type || 'unknown'}`}>{(ipo.type || '').toUpperCase()}</span>
                    <span className={`upcoming-tag tag-${ipo.exchange || 'unknown'}`}>{(ipo.exchange || '').toUpperCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="sidebar-card">
            <div className="sidebar-card-header"><div className="module-icon" style={{ background: 'transparent', width: '20px', height: '20px' }}><Icons.Pulse /></div><h3>Market Pulse</h3></div>
            <div className="news-list">
              {news.slice(0, 5).map((item, i) => (
                <div key={i} className="news-item">
                  <div className="news-headline">{item.title}</div>
                  <div className="news-time">{item.time}</div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>

      {/* MODAL */}
      {selectedIpo && (
        <div className="modal-overlay open" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>&times;</button>
            <div className="modal-content">
              <div className="modal-ipo-header">
                <div className="modal-avatar" style={{ background: avatarColor(selectedIpo.name) }}>{initials(selectedIpo.name)}</div>
                <div>
                  <div className="modal-company">{selectedIpo.name || 'Unknown Company'}</div>
                  <div className="modal-sector">{selectedIpo.sector || 'Various'} • {(selectedIpo.type || '').toUpperCase()}</div>
                </div>
                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                  <span className={`status-badge status-${selectedIpo.status || 'unknown'}`}>{(selectedIpo.status || '').toUpperCase()}</span>
                </div>
              </div>
              
              <div className="modal-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', margin: '20px 0' }}>
                <div className="stat-card" style={{ background: 'rgba(0,0,0,0.2)', padding: '12px' }}>
                  <div className="ipo-meta-label">{selectedIpo.status === 'listed' ? 'Offer Price' : 'Price Band'}</div>
                  <div className="stat-value" style={{ fontSize: '16px' }}>₹{selectedIpo.offerPrice || selectedIpo.priceRange}</div>
                </div>
                <div className="stat-card" style={{ background: 'rgba(0,0,0,0.2)', padding: '12px' }}>
                  <div className="ipo-meta-label">Lot Size</div>
                  <div className="stat-value" style={{ fontSize: '16px' }}>{selectedIpo.lotSize} Qty</div>
                </div>
                <div className="stat-card" style={{ background: 'rgba(59,130,246,0.1)', padding: '12px' }}>
                  <div className="ipo-meta-label" style={{ color: '#3B82F6' }}>{selectedIpo.status === 'listed' ? 'Listing Gain' : 'Current GMP'}</div>
                  <div className="stat-value" style={{ fontSize: '16px', color: '#10B981' }}>{selectedIpo.status === 'listed' ? `${selectedIpo.gain}%` : (selectedIpo.gmp ? `₹${selectedIpo.gmp}` : 'TBD')}</div>
                </div>
              </div>

              <div className="modal-desc" style={{ fontSize: '13px', lineHeight: '1.6', color: '#94A3B8' }}>
                <strong>Overview:</strong> {selectedIpo.desc}
              </div>

              {selectedIpo.status === 'open' && (
                <button className="modal-apply" onClick={(e) => applyNow(selectedIpo, e)}>🚀 Fast Apply</button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className={`toast ${toast.type} ${toast.show ? 'show' : ''}`}>{toast.message}</div>

      <style dangerouslySetInnerHTML={{ __html: `
        .fade-in { animation: fadeIn 0.4s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .glass-tooltip { background: rgba(27, 35, 53, 0.9); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); padding: 12px; border-radius: 8px; }
        .tooltip-row { display: flex; align-items: center; gap: 8px; margin-top: 4px; font-size: 11px; }
        .tooltip-row .dot { width: 6px; height: 6px; border-radius: 50%; }
      ` }} />
    </>
  );
};

export default App;
