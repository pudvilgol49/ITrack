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
  let h = 0; for (let c of name) h = (h * 31 + c.charCodeAt(0)) % AVATARS_COLORS.length;
  return AVATARS_COLORS[h];
}

function initials(name) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

// ─── CUSTOM CHART COMPONENTS ─────────────────────────────────

const renderActiveShape = (props) => {
  const RADIAN = Math.PI / 180;
  const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 10) * cos;
  const sy = cy + (outerRadius + 10) * sin;
  const mx = cx + (outerRadius + 30) * cos;
  const my = cy + (outerRadius + 30) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 22;
  const ey = my;
  const textAnchor = cos >= 0 ? 'start' : 'end';

  return (
    <g>
      <text x={cx} y={cy} dy={-8} textAnchor="middle" fill="#F1F5F9" style={{ fontSize: '14px', fontWeight: 'bold' }}>{payload.name}</text>
      <text x={cx} y={cy} dy={14} textAnchor="middle" fill="#94A3B8" style={{ fontSize: '12px' }}>{`${value} IPOs`}</text>
      <Sector
        cx={cx} cy={cy}
        innerRadius={innerRadius} outerRadius={outerRadius}
        startAngle={startAngle} endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx} cy={cy}
        startAngle={startAngle} endAngle={endAngle}
        innerRadius={outerRadius + 6} outerRadius={outerRadius + 10}
        fill={fill}
      />
    </g>
  );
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

  // ─── FETCHING ────────────────────────────────────────────────
  const fetchData = async () => {
    try {
      const [iposRes, newsRes, marketRes, trendingRes] = await Promise.all([
        fetch('/api/ipos'),
        fetch('/api/news'),
        fetch('/api/market/indices'),
        fetch('/api/market/trending')
      ]);
      setIpos(await iposRes.json());
      setNews(await newsRes.json());
      setMarketData(await marketRes.json());
      setTrendingStocks(await trendingRes.json());
      setLoading(false);
    } catch (err) {
      console.error('Fetch error:', err);
      showToast('❌ Error loading data', 'error');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
            <div className="logo-icon">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect width="18" height="18" rx="4" fill="#3B82F6"/>
                <path d="M4 13L7 8L10 11L13 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="logo-text">ITrack</span>
          </a>

          <div className="search-wrapper">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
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
            <button className="avatar-btn">PK</button>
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
                <div className="section-header"><div className="section-title"><span className="section-icon">🚀</span><h2>Open IPOs</h2></div></div>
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
                  <div className="section-title"><span className="section-icon">📋</span><h2>Listing History</h2></div>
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
                          <td><div className="td-company">{ipo.name}</div><div className="td-sub">{ipo.exchange.toUpperCase()} • {ipo.type}</div></td>
                          <td className="td-mono">{ipo.listDate}</td>
                          <td className="td-mono">₹{ipo.offerPrice}</td>
                          <td className="td-mono">₹{ipo.listPrice}</td>
                          <td className={ipo.gain >= 0 ? 'td-gain-pos' : 'td-gain-neg'}>{ipo.gain >= 0 ? '+' : ''}{ipo.gain}%</td>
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
                <div className="section-header"><div className="section-title"><span className="section-icon">📈</span><h2>Market Indices</h2></div></div>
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
                <div className="section-header"><div className="section-title"><span className="section-icon">🔥</span><h2>Trending Alpha Stocks</h2></div></div>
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                <div className="stat-card" style={{ height: '380px' }}>
                   <div className="stat-label">Sector Intelligence Wheel</div>
                   <div style={{ height: '300px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          activeIndex={activeIndex}
                          activeShape={renderActiveShape}
                          data={sectorData}
                          innerRadius={60}
                          outerRadius={90}
                          dataKey="value"
                          onMouseEnter={onPieEnter}
                          stroke="none"
                        >
                          {sectorData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip content={<PremiumTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                   </div>
                </div>

                <div className="stat-card" style={{ height: '380px' }}>
                   <div className="stat-label">Market Performance Matrix</div>
                   <div style={{ height: '300px', marginTop: '20px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis type="number" dataKey="subs" name="Subscription" unit="x" stroke="#64748B" fontSize={11} />
                        <YAxis type="number" dataKey="gain" name="Gain" unit="%" stroke="#64748B" fontSize={11} />
                        <ZAxis type="number" dataKey="mcap" range={[50, 400]} />
                        <Tooltip content={<PremiumTooltip />} />
                        <Scatter name="IPOs" data={scatterData} fill="#3B82F6">
                          {scatterData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.gain > 20 ? '#10B981' : '#3B82F6'} />
                          ))}
                        </Scatter>
                      </ScatterChart>
                    </ResponsiveContainer>
                   </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <aside className="sidebar">
          <div className="sidebar-card">
            <div className="sidebar-card-header"><span className="sidebar-icon">📅</span><h3>Pipeline</h3></div>
            <div className="upcoming-list">
              {upcomingIpos.map(ipo => (
                <div key={ipo.id} className="upcoming-item" onClick={() => openModal(ipo)} style={{ cursor: 'pointer' }}>
                  <div className="upcoming-date">{ipo.subscriptionDates}</div>
                  <div className="upcoming-name">{ipo.name}</div>
                  <div className="upcoming-tags">
                    <span className={`upcoming-tag type-${ipo.type}`}>{ipo.type.toUpperCase()}</span>
                    <span className={`upcoming-tag tag-${ipo.exchange}`}>{ipo.exchange.toUpperCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="sidebar-card">
            <div className="sidebar-card-header"><span className="sidebar-icon">📰</span><h3>Market Pulse</h3></div>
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
                  <div className="modal-company">{selectedIpo.name}</div>
                  <div className="modal-sector">{selectedIpo.sector} • {selectedIpo.type.toUpperCase()}</div>
                </div>
                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                  <span className={`status-badge status-${selectedIpo.status}`}>{selectedIpo.status.toUpperCase()}</span>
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
