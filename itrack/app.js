/* =====================================================
   ITRACK – APP.JS
   IPO data, search/filter, pagination, modal, refresh
   ===================================================== */

'use strict';

// ─── DATA ───────────────────────────────────────────────────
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

/** Master IPO dataset (will be updated by API if key is provided) */
let OPEN_IPOS = [
  {
    id: 'o1', name: 'Azure FinTech', sector: 'FinTech / Financial Services', sectorKey: 'fintech',
    type: 'mainboard', exchange: 'nse', status: 'open',
    priceRange: '₹450 – ₹475', lotSize: '32 Shares', gmp: +120, gmpPct: 25,
    subscriptionDates: 'Nov 15 – Nov 18, 2025', issueSize: '₹2,340 Cr', minInvestment: '₹15,200',
    desc: 'Azure FinTech offers digital lending, BNPL, and neo-banking services for India\'s underbanked segments. IPO proceeds will fund technology upgrades and pan-India expansion.'
  },
  {
    id: 'o2', name: 'Nova Green Energy', sector: 'Renewables', sectorKey: 'energy',
    type: 'sme', exchange: 'bse', status: 'open',
    priceRange: '₹85 – ₹90', lotSize: '1600 Shares', gmp: -5, gmpPct: -4,
    subscriptionDates: 'Nov 15 – Nov 20, 2025', issueSize: '₹48 Cr', minInvestment: '₹1,44,000',
    desc: 'Nova Green Energy manufactures solar panels and installs rooftop solar systems for residential and commercial clients across Western India.'
  },
  {
    id: 'o3', name: 'Solaris Tech', sector: 'Technology', sectorKey: 'tech',
    type: 'mainboard', exchange: 'nse',  status: 'open',
    priceRange: '₹195 – ₹210', lotSize: '70 Shares', gmp: +45, gmpPct: 21,
    subscriptionDates: 'Nov 14 – Nov 17, 2025', issueSize: '₹1,680 Cr', minInvestment: '₹14,700',
    desc: 'Solaris Tech is a SaaS platform for enterprise supply chain management. It serves 600+ corporate clients across 14 countries.'
  },
  {
    id: 'o4', name: 'Global Health', sector: 'Healthcare', sectorKey: 'healthcare',
    type: 'mainboard', exchange: 'bse', status: 'open',
    priceRange: '₹510 – ₹530', lotSize: '28 Shares', gmp: +30, gmpPct: 6,
    subscriptionDates: 'Nov 13 – Nov 16, 2025', issueSize: '₹3,200 Cr', minInvestment: '₹14,840',
    desc: 'Global Health Limited operates 28 multi-specialty hospitals under the Marengo brand. The IPO proceeds will fund new hospital construction and debt repayment.'
  },
  {
    id: 'o5', name: 'QuickShip Logistics', sector: 'Logistics', sectorKey: 'logistics',
    type: 'sme', exchange: 'nse', status: 'open',
    priceRange: '₹72 – ₹78', lotSize: '1800 Shares', gmp: +8, gmpPct: 10,
    subscriptionDates: 'Nov 16 – Nov 19, 2025', issueSize: '₹36 Cr', minInvestment: '₹1,40,400',
    desc: 'QuickShip provides last-mile delivery and warehousing solutions for e-commerce companies, operating 42 micro-fulfilment centres across Tier 2 and Tier 3 cities.'
  },
  {
    id: 'o6', name: 'Ratan Consumer Brands', sector: 'Consumer', sectorKey: 'consumer',
    type: 'mainboard', exchange: 'bse', status: 'open',
    priceRange: '₹310 – ₹328', lotSize: '45 Shares', gmp: +15, gmpPct: 5,
    subscriptionDates: 'Nov 12 – Nov 15, 2025', issueSize: '₹900 Cr', minInvestment: '₹14,760',
    desc: 'Ratan Consumer Brands owns 6 FMCG brands in personal care and packaged foods sold through 4 lakh retail touch-points across India.'
  },
];

let LISTED_IPOS = [
  { id:'l1', name:'Solaris Tech',     sector:'Technology',     sectorKey:'tech',       type:'mainboard', exchange:'nse', listDate:'Oct 24, 2025', offerPrice:210, listPrice:345,  gain:64.3,  status:'listed' },
  { id:'l2', name:'Quant Systems',    sector:'Technology',     sectorKey:'tech',       type:'sme',       exchange:'bse', listDate:'Oct 21, 2025', offerPrice:75,  listPrice:68,   gain:-9.3,  status:'listed' },
  { id:'l3', name:'Global Health',    sector:'Healthcare',     sectorKey:'healthcare', type:'mainboard', exchange:'bse', listDate:'Oct 18, 2025', offerPrice:530, listPrice:580,  gain:9.4,   status:'listed' },
  { id:'l4', name:'PayFast India',    sector:'FinTech',        sectorKey:'fintech',    type:'mainboard', exchange:'nse', listDate:'Oct 14, 2025', offerPrice:185, listPrice:310,  gain:67.6,  status:'listed' },
  { id:'l5', name:'Bharat EV Works',  sector:'Auto / EV',      sectorKey:'tech',       type:'mainboard', exchange:'bse', listDate:'Oct 8,  2025', offerPrice:245, listPrice:198,  gain:-19.2, status:'listed' },
  { id:'l6', name:'MediBridge Labs',  sector:'Healthcare',     sectorKey:'healthcare', type:'sme',       exchange:'nse', listDate:'Oct 3,  2025', offerPrice:120, listPrice:182,  gain:51.7,  status:'listed' },
  { id:'l7', name:'Zephyr Infra',     sector:'Infrastructure', sectorKey:'consumer',   type:'mainboard', exchange:'bse', listDate:'Sep 30, 2025', offerPrice:460, listPrice:490,  gain:6.5,   status:'listed' },
  { id:'l8', name:'NanoSpark Tech',   sector:'Technology',     sectorKey:'tech',       type:'sme',       exchange:'nse', listDate:'Sep 25, 2025', offerPrice:58,  listPrice:94,   gain:62.1,  status:'listed' },
  { id:'l9', name:'Horizon Retail',   sector:'Consumer',       sectorKey:'consumer',   type:'mainboard', exchange:'bse', listDate:'Sep 19, 2025', offerPrice:310, listPrice:285,  gain:-8.1,  status:'listed' },
  { id:'l10',name:'ClearSky Finance', sector:'FinTech',        sectorKey:'fintech',    type:'mainboard', exchange:'nse', listDate:'Sep 12, 2025', offerPrice:395, listPrice:435,  gain:10.1,  status:'listed' },
];

let UPCOMING_IPOS = [
  { name:'Velocitas Logistics', size:'₹1,200 Cr', dateRange:'Nov 22 – Nov 25', type:'mainboard', exchange:'nse', sector:'logistics' },
  { name:'NeoBank India',       size:'₹850 Cr',   dateRange:'Nov 28 – Dec 01', type:'mainboard', exchange:'bse', sector:'fintech' },
  { name:'Urban Organic Ltd',   size:'₹24 Cr',    dateRange:'Dec 05 – Dec 07', type:'sme',       exchange:'nse', sector:'consumer' },
  { name:'EcoEnergy Solutions', size:'₹450 Cr',   dateRange:'Dec 12 – Dec 15', type:'mainboard', exchange:'bse', sector:'energy' },
  { name:'FinTech Global',      size:'₹2,100 Cr', dateRange:'Dec 18 – Dec 21', type:'mainboard', exchange:'nse', sector:'fintech' },
];

const MARKET_NEWS = [
  { title:'Nifty reaches all-time high as tech stocks rally', time:'18 mins ago' },
  { title:'RBI maintains current repo rate in latest monetary policy meeting', time:'45 mins ago' },
  { title:'Upcoming SME IPOs to watch this quarter – analyst picks', time:'1 hour ago' },
  { title:'SEBI tightens norms for SME IPO promoter lock-in periods', time:'3 hours ago' },
  { title:'IPO market sees record ₹1.2 lakh crore mobilised in FY25', time:'5 hours ago' },
];

// ─── STATE ───────────────────────────────────────────────────
const state = {
  filterExchange: 'all',
  filterType:     'all',
  filterSector:   'all',
  searchQuery:    '',
  tablePage:      1,
  tablePageSize:  5,
  tableQuery:     '',
  selectedIpo:    null,
};

// ─── HELPERS ─────────────────────────────────────────────────
function fmt(num) { return num >= 0 ? `+${num}` : `${num}`; }
function fmtPct(p) { return p >= 0 ? `+${p}%` : `${p}%`; }

// ─── RENDER: OPEN IPOs ───────────────────────────────────────
function renderOpenIpos() {
  const grid  = document.getElementById('openIposGrid');
  const empty = document.getElementById('openEmptyState');
  if (!grid || !empty) return;

  const { filterExchange, filterType, filterSector, searchQuery } = state;

  let data = OPEN_IPOS.filter(ipo => {
    if (filterExchange !== 'all' && ipo.exchange !== filterExchange) return false;
    if (filterType     !== 'all' && ipo.type     !== filterType)     return false;
    if (filterSector   !== 'all' && ipo.sectorKey !== filterSector)  return false;
    if (searchQuery && !ipo.name.toLowerCase().includes(searchQuery) && !ipo.sector.toLowerCase().includes(searchQuery)) return false;
    return true;
  });

  if (data.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'flex';
    return;
  }
  empty.style.display = 'none';

  grid.innerHTML = data.map((ipo, i) => {
    const color  = avatarColor(ipo.name);
    const init   = initials(ipo.name);
    const gmpPos = ipo.gmp >= 0;
    const gmpStr = gmpPos ? `+₹${ipo.gmp} (${ipo.gmpPct}%)` : `-₹${Math.abs(ipo.gmp)} (${ipo.gmpPct}%)`;
    return `
    <div class="ipo-card" data-id="${ipo.id}" style="animation-delay:${i * 0.06}s">
      <div class="ipo-card-top">
        <div class="ipo-avatar-wrap">
          <div class="ipo-avatar" style="background:${color}">${init}</div>
          <div>
            <div class="ipo-name">${ipo.name}</div>
            <div class="ipo-sub">${ipo.sector}</div>
            <span class="type-chip type-${ipo.type}">${ipo.type.toUpperCase()}</span>
          </div>
        </div>
        <span class="status-badge status-open">OPEN</span>
      </div>
      <div class="ipo-meta">
        <div class="ipo-meta-item">
          <div class="ipo-meta-label">Issue Price</div>
          <div class="ipo-meta-val">${ipo.priceRange}</div>
        </div>
        <div class="ipo-meta-item">
          <div class="ipo-meta-label">Lot Size</div>
          <div class="ipo-meta-val">${ipo.lotSize}</div>
        </div>
      </div>
      <div class="ipo-footer">
        <div>
          <div class="ipo-meta-label">GMP</div>
          <div class="gmp ${gmpPos ? 'gmp-pos': 'gmp-neg'}">${gmpStr}</div>
        </div>
        <button class="apply-btn" onclick="applyNow('${ipo.id}', event)">Apply Now</button>
      </div>
    </div>`;
  }).join('');

  // card click → modal
  grid.querySelectorAll('.ipo-card').forEach(card => {
    card.addEventListener('click', () => openModal(card.dataset.id));
  });
}

// ─── RENDER: RECENTLY LISTED TABLE ───────────────────────────
function renderListedTable() {
  const tbody = document.getElementById('listedTableBody');
  if (!tbody) return;

  const { tablePage, tablePageSize, tableQuery, filterExchange, filterType, filterSector } = state;

  let data = LISTED_IPOS.filter(ipo => {
    if (filterExchange !== 'all' && ipo.exchange !== filterExchange) return false;
    if (filterType     !== 'all' && ipo.type     !== filterType)     return false;
    if (filterSector   !== 'all' && ipo.sectorKey !== filterSector)  return false;
    if (tableQuery) {
      const q = tableQuery;
      const matchName = ipo.name && ipo.name.toLowerCase().includes(q);
      const matchSector = ipo.sector && ipo.sector.toLowerCase().includes(q);
      if (!matchName && !matchSector) return false;
    }
    return true;
  });

  const total = data.length;
  const pages = Math.max(1, Math.ceil(total / tablePageSize));
  const curPage = Math.min(tablePage, pages);
  const slice = data.slice((curPage - 1) * tablePageSize, curPage * tablePageSize);

  tbody.innerHTML = slice.map(ipo => {
    const gainPos = ipo.gain >= 0;
    const gainStr = gainPos ? `+${Number(ipo.gain).toFixed(4)}%` : `${Number(ipo.gain).toFixed(4)}%`;
    return `
    <tr data-id="${ipo.id}" onclick="">
      <td>
        <div class="td-company">${ipo.name}</div>
        <div class="td-sub">${ipo.exchange.toUpperCase()} • ${ipo.type}</div>
      </td>
      <td><span class="status-badge ${ipo.exchange === 'nse' ? 'tag-nse' : 'tag-bse'}" style="font-size:10px">${ipo.exchange.toUpperCase()}</span></td>
      <td class="td-mono">${ipo.listDate}</td>
      <td class="td-mono">₹${ipo.offerPrice}</td>
      <td class="td-mono">₹${ipo.listPrice}</td>
      <td class="${gainPos ? 'td-gain-pos' : 'td-gain-neg'}">${gainStr}</td>
      <td><span class="status-badge status-listed">LISTED</span></td>
    </tr>`;
  }).join('');

  renderPagination(pages, curPage);
}

function renderPagination(pages, current) {
  const pag = document.getElementById('tablePagination');
  if (pages <= 1) { pag.innerHTML = ''; return; }
  let html = `<button class="page-btn" onclick="gotoPage(${current - 1})" ${current === 1 ? 'disabled' : ''}>‹</button>`;
  for (let p = 1; p <= pages; p++) {
    html += `<button class="page-btn ${p === current ? 'active' : ''}" onclick="gotoPage(${p})">${p}</button>`;
  }
  html += `<button class="page-btn" onclick="gotoPage(${current + 1})" ${current === pages ? 'disabled' : ''}>›</button>`;
  pag.innerHTML = html;
}

window.gotoPage = function(p) {
  state.tablePage = p;
  renderListedTable();
};

// ─── RENDER: UPCOMING SIDEBAR ─────────────────────────────────
function renderUpcoming() {
  const list = document.getElementById('upcomingList');
  if (!list) return;
  list.innerHTML = UPCOMING_IPOS.map(ipo => `
    <div class="upcoming-item">
      <div class="upcoming-date">${ipo.dateRange}</div>
      <div class="upcoming-name">${ipo.name}</div>
      <div class="upcoming-size">Expected Size: ${ipo.size}</div>
      <div class="upcoming-tags">
        <span class="upcoming-tag type-${ipo.type}">${ipo.type.toUpperCase()}</span>
        <span class="upcoming-tag tag-${ipo.exchange}">${ipo.exchange.toUpperCase()}</span>
      </div>
    </div>`).join('');
}

// ─── RENDER: MARKET NEWS SIDEBAR ─────────────────────────────
function renderNews() {
  const list = document.getElementById('newsList');
  if (!list) return;
  list.innerHTML = MARKET_NEWS.map(n => `
    <div class="news-item">
      <div class="news-headline">${n.title}</div>
      <div class="news-time">${n.time}</div>
    </div>`).join('');
}

// ─── RENDER: STATS ────────────────────────────────────────────
function renderStats() {
  const openValEl = document.getElementById('statOpenVal');
  const listedValEl = document.getElementById('statListedVal');
  const sentEl = document.getElementById('statSentimentVal');
  const badgeEl = document.getElementById('statSentimentBadge');

  const { filterExchange, filterType, filterSector } = state;
  const filteredOpen = OPEN_IPOS.filter(ipo => {
    if (filterExchange !== 'all' && ipo.exchange !== filterExchange) return false;
    if (filterType !== 'all' && ipo.type !== filterType) return false;
    if (filterSector !== 'all' && ipo.sectorKey !== filterSector) return false;
    return true;
  });
  const filteredListed = LISTED_IPOS.filter(ipo => {
    if (filterExchange !== 'all' && ipo.exchange !== filterExchange) return false;
    if (filterType !== 'all' && ipo.type !== filterType) return false;
    if (filterSector !== 'all' && ipo.sectorKey !== filterSector) return false;
    return true;
  });

  if (openValEl) openValEl.textContent = filteredOpen.length;
  if (listedValEl) listedValEl.textContent = filteredListed.length;
  
  // sentiment based on avg gain of filtered listings
  const avg = filteredListed.length > 0 
    ? filteredListed.slice(0, 5).reduce((a, b) => a + Number(b.gain), 0) / Math.min(filteredListed.length, 5)
    : 0;
  
  if (sentEl && badgeEl) {
    if (avg > 5) { 
      sentEl.textContent = 'Bullish'; 
      badgeEl.className = 'stat-badge badge-green'; 
      badgeEl.textContent = '+' + avg.toFixed(1) + '%'; 
    }
    else if (avg < -5) { 
      sentEl.textContent = 'Bearish'; 
      badgeEl.className = 'stat-badge badge-red'; 
      badgeEl.textContent = avg.toFixed(1) + '%'; 
    }
    else { 
      sentEl.textContent = 'Neutral'; 
      badgeEl.className = 'stat-badge badge-amber'; 
      badgeEl.textContent = avg.toFixed(1) + '%'; 
    }
  }
}

// ─── SEARCH ───────────────────────────────────────────────────
function setupSearch() {
  const input = document.getElementById('globalSearch');
  const sugg  = document.getElementById('searchSuggestions');

  input.addEventListener('input', () => {
    const q = input.value.toLowerCase().trim();
    state.searchQuery = q;
    renderOpenIpos();

    if (!q) { sugg.classList.remove('open'); return; }

    const matches = [...OPEN_IPOS, ...LISTED_IPOS, ...UPCOMING_IPOS.map(i => ({...i, status:'upcoming', id:'u_'+i.name}))]
      .filter(ipo => ipo.name.toLowerCase().includes(q) || ipo.sector.toLowerCase().includes(q))
      .slice(0, 6);

    if (!matches.length) { sugg.classList.remove('open'); return; }

    sugg.innerHTML = matches.map(ipo => `
      <div class="search-item" data-id="${ipo.id || ''}">
        <div class="ipo-avatar" style="width:28px;height:28px;border-radius:6px;font-size:10px;background:${avatarColor(ipo.name)};display:flex;align-items:center;justify-content:center;font-weight:700;color:#fff;flex-shrink:0">${initials(ipo.name)}</div>
        <div>
          <div class="search-item-name">${ipo.name}</div>
        </div>
        <span class="search-item-badge">${(ipo.status || 'upcoming').toUpperCase()}</span>
        <span class="search-item-sub">${ipo.sector}</span>
      </div>`).join('');
    sugg.classList.add('open');
  });

  const tableInput = document.getElementById('tableSearch');
  if (tableInput) {
    tableInput.addEventListener('input', () => {
      state.tableQuery = tableInput.value.toLowerCase().trim();
      state.tablePage = 1; // Reset to first page on filter
      renderListedTable();
    });
  }

  document.addEventListener('click', e => {
    if (!sugg.contains(e.target) && e.target !== input) sugg.classList.remove('open');
  });
}

// ─── FILTER CHIPS ────────────────────────────────────────────
function setupFilters() {
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      const val    = chip.dataset.val;
      chip.closest('.filter-chips').querySelectorAll('.chip').forEach(c => c.classList.remove('chip-active'));
      chip.classList.add('chip-active');
      if (filter === 'exchange') state.filterExchange = val;
      if (filter === 'type')     state.filterType     = val;
      state.tablePage = 1;
      renderOpenIpos();
      renderListedTable();
    });
  });

  const sectorFilt = document.getElementById('sectorFilter');
  if (sectorFilt) {
    sectorFilt.addEventListener('change', e => {
      state.filterSector = e.target.value;
      state.tablePage = 1;
      renderOpenIpos();
      renderListedTable();
    });
  }
}

// ─── MODAL ───────────────────────────────────────────────────
function openModal(id) {
  const ipo = OPEN_IPOS.find(i => i.id === id);
  if (!ipo) return;
  state.selectedIpo = ipo;

  const color = avatarColor(ipo.name);
  const init  = initials(ipo.name);
  const gmpPos = ipo.gmp >= 0;
  const gmpStr = gmpPos ? `+₹${ipo.gmp} (${ipo.gmpPct}%)` : `-₹${Math.abs(ipo.gmp)} (${ipo.gmpPct}%)`;

  document.getElementById('modalContent').innerHTML = `
    <div class="modal-ipo-header">
      <div class="modal-avatar" style="background:${color}">${init}</div>
      <div>
        <div class="modal-company">${ipo.name}</div>
        <div class="modal-sector">${ipo.sector} · <span class="type-chip type-${ipo.type}">${ipo.type.toUpperCase()}</span></div>
      </div>
      <span class="status-badge status-open" style="margin-left:auto">OPEN</span>
    </div>
    <div class="modal-grid">
      <div class="modal-field"><div class="modal-field-lbl">Issue Price</div><div class="modal-field-val">${ipo.priceRange}</div></div>
      <div class="modal-field"><div class="modal-field-lbl">Lot Size</div><div class="modal-field-val">${ipo.lotSize}</div></div>
      <div class="modal-field"><div class="modal-field-lbl">Issue Size</div><div class="modal-field-val">${ipo.issueSize}</div></div>
      <div class="modal-field"><div class="modal-field-lbl">Min. Investment</div><div class="modal-field-val">${ipo.minInvestment}</div></div>
      <div class="modal-field"><div class="modal-field-lbl">Subscription Dates</div><div class="modal-field-val" style="font-size:13px">${ipo.subscriptionDates}</div></div>
      <div class="modal-field"><div class="modal-field-lbl">GMP</div><div class="modal-field-val ${gmpPos ? 'td-gain-pos':'td-gain-neg'}">${gmpStr}</div></div>
    </div>
    <div class="modal-desc">${ipo.desc}</div>
    <button class="modal-apply" onclick="applyNow('${ipo.id}', event)">🚀 Apply Now via ASBA / UPI</button>
  `;

  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

window.closeModal = function() {
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

window.applyNow = function(id, e) {
  if (e) e.stopPropagation();
  const ipo = OPEN_IPOS.find(i => i.id === id);
  showToast(`Redirecting to apply for ${ipo ? ipo.name : 'IPO'}…`, 'info');
  window.closeModal();
};

// ─── REFRESH ─────────────────────────────────────────────────
function setupRefresh() {
  const btn = document.getElementById('refreshBtn');
  const ind = document.getElementById('refreshIndicator');

  function doRefresh() {
    btn.style.animation = 'spin 0.7s linear';
    ind.classList.add('pulsing');
    showToast('Data refreshed successfully', 'success');
    setTimeout(() => {
      btn.style.animation = '';
      ind.classList.remove('pulsing');
    }, 800);
    renderStats();
    renderOpenIpos();
    renderListedTable();
  }

  btn.addEventListener('click', doRefresh);

  // auto-refresh every 5 minutes (240000ms simulated; show indicator every 2 min)
  setInterval(() => {
    ind.classList.add('pulsing');
    setTimeout(() => ind.classList.remove('pulsing'), 3000);
  }, 120000);
}

// ─── TOAST ────────────────────────────────────────────────────
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type}`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ─── NAV INTERACTION ─────────────────────────────────────────
function setupNav() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      const page = link.dataset.page;
      if (page !== 'dashboard') {
        showToast(`${page.charAt(0).toUpperCase() + page.slice(1)} page coming soon!`, 'info');
      }
    });
  });

  // Sidebar CTAs
  const viewCalBtn = document.getElementById('viewCalBtn');
  if (viewCalBtn) {
    viewCalBtn.addEventListener('click', () => showToast('Full calendar view coming soon!', 'info'));
  }
}

// CSS for spin animation
const style = document.createElement('style');
style.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(style);

// ─── API INTEGRATION ───────────────────────────────────────────
const INDIAN_API_KEY = 'sk-live-YCK9rZely6s6huPKtanVVRNMPiuHrI7QMyzed2pi'; // <-- paste your indianapi.in key here
const API_BASE_URL = 'https://stock.indianapi.in/ipo';

function getSectorDetails(name, desc) {
  const n = (name || "").toLowerCase();
  const d = (desc || "").toLowerCase();
  
  if (n.includes("bank") || n.includes("finance") || n.includes("capital") || n.includes("fintech") || d.includes("bank") || d.includes("finance") || d.includes("fintech")) {
    return { name: "Fintech", key: "fintech" };
  }
  if (n.includes("tech") || n.includes("software") || n.includes("solutions") || n.includes("global") || d.includes("software") || d.includes("solution")) {
    return { name: "Technology", key: "it" };
  }
  if (n.includes("power") || n.includes("energy") || n.includes("solar") || n.includes("gas") || d.includes("energy") || d.includes("solar")) {
    return { name: "Energy", key: "energy" };
  }
  if (n.includes("health") || n.includes("pharma") || n.includes("medical") || n.includes("hospital") || d.includes("health") || d.includes("pharma")) {
    return { name: "Healthcare", key: "healthcare" };
  }
  if (n.includes("logistics") || n.includes("courier") || n.includes("transport") || d.includes("logistics") || d.includes("courier")) {
    return { name: "Logistics", key: "logistics" };
  }
  if (n.includes("retail") || n.includes("consumer") || n.includes("food") || n.includes("lifestyle") || d.includes("consumer") || d.includes("food")) {
    return { name: "Consumer", key: "consumer" };
  }
  if (n.includes("infra") || n.includes("construct") || n.includes("build") || n.includes("estate") || d.includes("infrastructure")) {
    return { name: "Infrastructure", key: "infrastructure" };
  }
  if (n.includes("auto") || n.includes("motor") || n.includes("tire") || d.includes("automotive")) {
    return { name: "Automotive", key: "automotive" };
  }
  
  return { name: "Various", key: "all" };
}

async function fetchLiveIPOData() {
  if (INDIAN_API_KEY === 'YOUR_INDIANAPI_KEY_HERE') {
    console.warn("API Key not set. Falling back to mock data.");
    return false; // Key not configured yet
  }

  try {
    const response = await fetch(API_BASE_URL, {
      method: 'GET',
      headers: { 'X-Api-Key': INDIAN_API_KEY }
    });
    
    if (!response.ok) throw new Error(`API Error: ${response.status}`);
    const data = await response.json();
    
    // Mapping IndianAPI data structure to our app structure
    if (data && (data.active || data.listed || data.upcoming)) {
      
      // Map Active IPOs
      if (data.active && data.active.length > 0) {
        OPEN_IPOS = data.active.map((ipo, idx) => {
          const sd = getSectorDetails(ipo.name || ipo.symbol, ipo.additional_text);
          return {
            id: `api-o${idx}`, name: ipo.name || ipo.symbol, sector: sd.name, sectorKey: sd.key,
            type: ipo.is_sme ? 'sme' : 'mainboard', exchange: ipo.is_sme ? 'bse' : 'nse', status: 'open',
            priceRange: `₹${ipo.min_price || 0} - ₹${ipo.max_price || 0}`, lotSize: `${ipo.lot_size || 0} Shares`, 
            gmp: 'N/A', gmpPct: 'N/A', 
            subscriptionDates: `${ipo.bidding_start_date} - ${ipo.bidding_end_date}`, issueSize: `N/A`,
            minInvestment: `₹${(ipo.max_price || 0) * (ipo.lot_size || 0)}`,
            desc: ipo.additional_text || 'Live fetched IPO data.'
          };
        });
      }

      // Map Listed IPOs  
      if (data.listed && data.listed.length > 0) {
        LISTED_IPOS = data.listed.map((ipo, idx) => {
          const sd = getSectorDetails(ipo.name || ipo.symbol, "");
          return {
            id: `api-l${idx}`, name: ipo.name || ipo.symbol, type: ipo.is_sme ? 'sme' : 'mainboard', exchange: ipo.is_sme ? 'bse' : 'nse',
            sector: sd.name, sectorKey: sd.key,
            listDate: ipo.listing_date || 'N/A', offerPrice: ipo.issue_price || 0, 
            listPrice: ipo.listing_price || 0, gain: ipo.listing_gains || 0, 
            status: ipo.listing_gains >= 0 ? 'positive' : 'negative'
          };
        });
      }

      // Map Upcoming IPOs
      if (data.upcoming && data.upcoming.length > 0) {
        UPCOMING_IPOS = data.upcoming.map((ipo, idx) => ({
          id: `api-u${idx}`, name: ipo.name || ipo.symbol,
          dates: ipo.bidding_start_date ? `Opens ${ipo.bidding_start_date}` : 'Dates TBA',
          estSize: `N/A`,
          tag: ipo.is_sme ? 'SME' : 'Mainboard'
        }));
      }

      return true;
    }
    return false;
  } catch(err) {
    console.error("Failed to fetch live IPO data:", err);
    return false;
  }
}

// ─── INIT ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  // Modal listeners attached early
  const modalClose = document.getElementById('modalClose');
  const modalOverlay = document.getElementById('modalOverlay');
  if (modalClose) modalClose.addEventListener('click', window.closeModal);
  if (modalOverlay) {
    modalOverlay.addEventListener('click', e => {
      if (e.target === modalOverlay) window.closeModal();
    });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') window.closeModal(); });

  // Attempt to fetch live data
  const isLive = await fetchLiveIPOData();
  if (isLive) console.log("Using LIVE IPO data from IndianAPI.");

  renderStats();
  renderOpenIpos();
  renderListedTable();
  renderUpcoming();
  renderNews();
  setupSearch();
  setupFilters();
  setupRefresh();
  setupNav();

  // Welcome toast after short delay
  setTimeout(() => showToast(isLive ? '✅ Live data loaded from IndianAPI' : '✅ Welcome to ITrack – Mock Data Loaded', 'success'), 800);
});
