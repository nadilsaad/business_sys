import { useEffect, useMemo, useRef, useState } from 'react';
import { Chart, registerables } from 'chart.js';
import api from './api.js';

Chart.register(...registerables);

const pageTitles = {
  dashboard: 'Dashboard',
  sales: 'Sales',
  expenses: 'Expenses',
  stock: 'Stock / Products',
  debtors: 'Debtors',
  reports: 'Reports',
  history: 'History',
  settings: 'Settings'
};

const chartSeries = {
  weekly: {
    labels: ['Ju', 'Al', 'Ju', 'Ch', 'Ij', 'Sa', 'Ap'],
    sales: [850000, 1200000, 950000, 1400000, 1100000, 1800000, 2540000],
    expenses: [400000, 650000, 420000, 700000, 550000, 900000, 1120000]
  },
  monthly: {
    labels: ['Nov', 'Des', 'Jan', 'Feb', 'Mac', 'Apr', 'Mei'],
    sales: [6800000, 7200000, 5900000, 8100000, 7500000, 9200000, 12400000],
    expenses: [3200000, 3800000, 2900000, 4100000, 3600000, 4800000, 5200000]
  },
  yearly: {
    labels: ['2019', '2020', '2021', '2022', '2023', '2024', '2025'],
    sales: [45000000, 38000000, 52000000, 61000000, 74000000, 88000000, 102000000],
    expenses: [22000000, 19000000, 26000000, 30000000, 36000000, 42000000, 48000000]
  }
};

const sparkData = {
  sales: [850, 1200, 950, 1400, 1100, 1800, 2540],
  exp: [400, 650, 420, 700, 550, 900, 1120],
  profit: [450, 550, 530, 700, 550, 900, 1420],
  stock: [900, 950, 1000, 950, 980, 960, 980]
};

const formatCurrency = (value) => `TSH ${Math.round(value).toLocaleString()}`;

const todayString = () => new Date().toISOString().split('T')[0];

function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState('');
  const [sales, setSales] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [stock, setStock] = useState([]);
  const [debtors, setDebtors] = useState([]);
  const [totals, setTotals] = useState({ totalSales: 0, totalExpenses: 0, totalProfit: 0, totalValue: 0, totalDebt: 0 });
  const [chartPeriod, setChartPeriod] = useState('weekly');
  const [chartInstance, setChartInstance] = useState(null);
  const [modalOpen, setModalOpen] = useState(null);
  const [reportDetail, setReportDetail] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [salesFilter, setSalesFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [saleForm, setSaleForm] = useState({ product: '', qty: 1, price: 0, customer: '', payment: 'Cash', note: '' });
  const [expenseForm, setExpenseForm] = useState({ desc: '', cat: 'Business Equipment', amount: 0, date: todayString(), note: '' });
  const [stockForm, setStockForm] = useState({ name: '', cat: 'Phone Accessories', qty: 0, buy: 0, sell: 0, min: 5 });
  const [debtorForm, setDebtorForm] = useState({ name: '', phone: '', amount: 0, due: todayString(), note: '' });
  const [stockUpdateForm, setStockUpdateForm] = useState({ productId: '', type: 'add', qty: 0, reason: '' });
  const [currency, setCurrency] = useState('TSH — Tanzanian Shilling');
  const chartRef = useRef(null);

  useEffect(() => {
    setDate();
    loadDashboard();
  }, []);

  useEffect(() => {
    if (!chartRef.current) return;

    const ctx = chartRef.current.getContext('2d');
    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: chartSeries[chartPeriod].labels,
        datasets: [
          {
            label: 'Sales',
            data: chartSeries[chartPeriod].sales,
            borderColor: '#4f8ef7',
            backgroundColor: 'rgba(79,142,247,0.08)',
            tension: 0.4,
            pointRadius: 4,
            pointBackgroundColor: '#4f8ef7',
            pointBorderColor: 'var(--bg2)',
            pointBorderWidth: 2,
            fill: true,
            borderWidth: 2
          },
          {
            label: 'Expenses',
            data: chartSeries[chartPeriod].expenses,
            borderColor: '#f75f6c',
            backgroundColor: 'rgba(247,95,108,0.06)',
            tension: 0.4,
            pointRadius: 4,
            pointBackgroundColor: '#f75f6c',
            pointBorderColor: 'var(--bg2)',
            pointBorderWidth: 2,
            fill: true,
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: '#8a96b0', font: { size: 12, family: 'Plus Jakarta Sans' }, usePointStyle: true, pointStyleWidth: 8 }
          },
          tooltip: {
            backgroundColor: '#1a2340',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            titleColor: '#e8edf5',
            bodyColor: '#8a96b0',
            callbacks: {
              label: (context) => `  ${context.dataset.label}: TSH ${context.raw.toLocaleString()}`
            }
          }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#5a6480', font: { size: 11 } } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#5a6480', font: { size: 11 }, callback: (value) => `TSH ${value / 1000}K` } }
        }
      }
    });
    setChartInstance(chart);

    return () => {
      chart.destroy();
      setChartInstance(null);
    };
  }, []);

  useEffect(() => {
    if (!chartInstance) return;
    chartInstance.data.labels = chartSeries[chartPeriod].labels;
    chartInstance.data.datasets[0].data = chartSeries[chartPeriod].sales;
    chartInstance.data.datasets[1].data = chartSeries[chartPeriod].expenses;
    chartInstance.update('active');
  }, [chartInstance, chartPeriod]);

  const setDate = () => {
    const d = new Date();
    const opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    setCurrentDate(d.toLocaleDateString('sw-TZ', opts));
  };

  const loadDashboard = async () => {
    try {
      const { data } = await api.get('/dashboard');
      setSales(data.sales);
      setExpenses(data.expenses);
      setStock(data.stock);
      setDebtors(data.debtors);
      setTotals(data.totals || {});
      if (!stockUpdateForm.productId && data.stock.length) {
        setStockUpdateForm((prev) => ({ ...prev, productId: data.stock[0]._id }));
      }
    } catch (error) {
      showToast('Unable to load data from the server', 'error');
    }
  };

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts((current) => [...current, { id, message, type }]);
    setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 3000);
  };

  const handlePageChange = (page) => {
    setActivePage(page);
    if (sidebarOpen) setSidebarOpen(false);
  };

  const openModal = (id) => {
    setModalOpen(id);
    if (id === 'expenseModal') setExpenseForm((prev) => ({ ...prev, date: todayString() }));
    if (id === 'debtorModal') setDebtorForm((prev) => ({ ...prev, due: todayString() }));
    if (id === 'saleModal') setSaleForm((prev) => ({ ...prev, qty: 1, price: 0, customer: '', payment: 'Cash', note: '' }));
  };

  const closeModal = () => setModalOpen(null);

  const handleSaleSubmit = async () => {
    if (!saleForm.product) return showToast('Please select a product', 'error');
    try {
      const payload = {
        product: saleForm.product,
        customer: saleForm.customer || 'Mteja',
        qty: Number(saleForm.qty) || 1,
        price: Number(saleForm.price) || 0,
        payment: saleForm.payment,
        status: 'paid'
      };
      const { data } = await api.post('/sales', payload);
      setSales((current) => [data, ...current]);
      loadDashboard();
      closeModal();
      showToast('Sale saved! ' + formatCurrency(data.total), 'success');
    } catch (error) {
      showToast('Failed to save sale', 'error');
    }
  };

  const handleExpenseSubmit = async () => {
    if (!expenseForm.desc || Number(expenseForm.amount) <= 0) return showToast('Complete the expense form', 'error');
    try {
      const { data } = await api.post('/expenses', {
        desc: expenseForm.desc,
        cat: expenseForm.cat,
        amount: Number(expenseForm.amount),
        date: expenseForm.date
      });
      setExpenses((current) => [data, ...current]);
      loadDashboard();
      closeModal();
      showToast('Expense saved!', 'success');
    } catch (error) {
      showToast('Failed to save expense', 'error');
    }
  };

  const handleStockSubmit = async () => {
    if (!stockForm.name) return showToast('Please enter product name', 'error');
    try {
      const { data } = await api.post('/stock', {
        name: stockForm.name,
        cat: stockForm.cat,
        qty: Number(stockForm.qty),
        buy: Number(stockForm.buy),
        sell: Number(stockForm.sell),
        min: Number(stockForm.min)
      });
      setStock((current) => [...current, data]);
      loadDashboard();
      closeModal();
      showToast('New product saved!', 'success');
    } catch (error) {
      showToast('Failed to save product', 'error');
    }
  };

  const handleDebtorSubmit = async () => {
    if (!debtorForm.name || Number(debtorForm.amount) <= 0) return showToast('Complete the debtor form', 'error');
    try {
      const { data } = await api.post('/debtors', {
        name: debtorForm.name,
        phone: debtorForm.phone,
        amount: Number(debtorForm.amount),
        due: debtorForm.due,
        note: debtorForm.note
      });
      setDebtors((current) => [data, ...current]);
      loadDashboard();
      closeModal();
      showToast('Debtor saved!', 'success');
    } catch (error) {
      showToast('Failed to save debtor', 'error');
    }
  };

  const handleStockUpdate = async () => {
    if (!stockUpdateForm.productId || Number(stockUpdateForm.qty) <= 0) return showToast('Enter update quantity', 'error');
    try {
      const { data } = await api.patch(`/stock/${stockUpdateForm.productId}`, {
        qty: Number(stockUpdateForm.qty),
        type: stockUpdateForm.type
      });
      setStock((current) => current.map((item) => (item._id === data._id ? data : item)));
      loadDashboard();
      closeModal();
      showToast(`Stock updated for ${data.name}`, 'success');
    } catch (error) {
      showToast('Failed to update stock', 'error');
    }
  };

  const filteredSales = useMemo(() => {
    const query = salesFilter.trim().toLowerCase();
    if (!query) return sales;
    return sales.filter((sale) =>
      sale.product.toLowerCase().includes(query) ||
      sale.customer.toLowerCase().includes(query) ||
      sale.payment.toLowerCase().includes(query)
    );
  }, [salesFilter, sales]);

  const filteredStock = useMemo(() => {
    const query = stockFilter.trim().toLowerCase();
    if (!query) return stock;
    return stock.filter((item) =>
      item.name.toLowerCase().includes(query) ||
      item.cat.toLowerCase().includes(query)
    );
  }, [stockFilter, stock]);

  const topProducts = useMemo(() => {
    const totalsByProduct = sales.reduce((acc, item) => {
      acc[item.product] = (acc[item.product] || 0) + item.total;
      return acc;
    }, {});
    return Object.entries(totalsByProduct)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, value]) => ({ name, value }));
  }, [sales]);

  const historyItems = useMemo(() => {
    const saleItems = sales.slice(0, 6).map((item) => ({
      icon: '💰',
      name: `Sale: ${item.product}`,
      sub: `${item.customer} · ${item.time}`,
      amount: `+${formatCurrency(item.total)}`,
      color: 'var(--green)'
    }));
    const expItems = expenses.slice(0, 6).map((item) => ({
      icon: '📝',
      name: `Expense: ${item.desc}`,
      sub: `${item.cat} · ${item.date}`,
      amount: `-${formatCurrency(item.amount)}`,
      color: 'var(--red)'
    }));
    return [...saleItems, ...expItems].sort((a, b) => (a.name > b.name ? -1 : 1));
  }, [sales, expenses]);

  const reportContent = useMemo(() => {
    if (!reportDetail) return null;
    if (reportDetail === 'pl') {
      return (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px', marginBottom: '24px' }}>
            <div className="mini-stat"><div className="mini-stat-val" style={{ color: 'var(--green)' }}>{formatCurrency(totals.totalSales)}</div><div className="mini-stat-label">Total Sales</div></div>
            <div className="mini-stat"><div className="mini-stat-val" style={{ color: 'var(--red)' }}>{formatCurrency(totals.totalExpenses)}</div><div className="mini-stat-label">Total Expenses</div></div>
            <div className="mini-stat"><div className="mini-stat-val" style={{ color: totals.totalProfit >= 0 ? 'var(--green)' : 'var(--red)' }}>{formatCurrency(totals.totalProfit)}</div><div className="mini-stat-label">Net Profit</div></div>
          </div>
          <table className="data-table"><thead><tr><th>Product</th><th>Sales</th><th>Cost</th><th>Profit</th><th>Margin</th></tr></thead>
            <tbody>{sales.map((s) => (<tr key={s._id || s.id}><td>{s.product}</td><td>{formatCurrency(s.total)}</td><td>{formatCurrency(s.total - s.profit)}</td><td style={{ color: 'var(--green)' }}>{formatCurrency(s.profit)}</td><td style={{ color: 'var(--green)' }}>{((s.profit / s.total) * 100).toFixed(0)}%</td></tr>))}</tbody>
          </table>
        </div>
      );
    }
    if (reportDetail === 'stock') {
      return (
        <div>
          <div style={{ marginBottom: '16px' }}><div className="mini-stat" style={{ display: 'inline-block', minWidth: '200px' }}><div className="mini-stat-val" style={{ color: 'var(--purple)' }}>{formatCurrency(totals.totalValue)}</div><div className="mini-stat-label">Total Value</div></div></div>
          <table className="data-table"><thead><tr><th>Product</th><th>Quantity</th><th>Cost Price</th><th>Value</th><th>Status</th></tr></thead>
            <tbody>{stock.map((item) => (<tr key={item._id || item.id}><td><strong>{item.name}</strong></td><td>{item.qty}</td><td>{formatCurrency(item.buy)}</td><td>{formatCurrency(item.buy * item.qty)}</td><td><span className={`status-pill ${item.qty === 0 ? 'overdue' : item.qty <= item.min ? 'pending' : 'paid'}`}>{item.qty === 0 ? 'Out of Stock' : item.qty <= item.min ? 'Low' : 'Good'}</span></td></tr>))}</tbody>
          </table>
        </div>
      );
    }
    if (reportDetail === 'purchases') {
      return (
        <table className="data-table"><thead><tr><th>Product</th><th>Customer</th><th>Quantity</th><th>Total</th><th>Time</th></tr></thead>
          <tbody>{sales.map((s) => (<tr key={s._id || s.id}><td><strong>{s.product}</strong></td><td>{s.customer}</td><td>{s.qty}</td><td>{formatCurrency(s.total)}</td><td style={{ color: 'var(--text3)' }}>{s.time}</td></tr>))}</tbody>
        </table>
      );
    }
    if (reportDetail === 'debtors') {
      return (
        <div>
          <div style={{ marginBottom: '16px' }}><div className="mini-stat" style={{ display: 'inline-block', minWidth: '200px' }}><div className="mini-stat-val" style={{ color: 'var(--red)' }}>{formatCurrency(totals.totalDebt)}</div><div className="mini-stat-label">Total Debt</div></div></div>
          <table className="data-table"><thead><tr><th>Name</th><th>Phone</th><th>Amount</th><th>Due Date</th><th>Details</th></tr></thead>
            <tbody>{debtors.map((debtor) => (<tr key={debtor._id || debtor.id}><td><strong>{debtor.name}</strong></td><td>{debtor.phone}</td><td style={{ color: 'var(--red)', fontWeight: 600 }}>{formatCurrency(debtor.amount)}</td><td>{debtor.due}</td><td style={{ color: 'var(--text3)' }}>{debtor.note}</td></tr>))}</tbody>
          </table>
        </div>
      );
    }
    return null;
  }, [reportDetail, sales, stock, debtors, totals]);

  const renderSpark = (data, color) => (
    <div className="sparkline">{data.map((value, index) => (<div key={index} className="spark-bar" style={{ height: `${Math.max(20, (value / Math.max(...data)) * 100).toFixed(0)}%`, background: color }} />))}</div>
  );

  const selectedStockProduct = stock.find((item) => item._id === stockUpdateForm.productId);

  return (
    <div>
      <button className="hamburger" onClick={() => setSidebarOpen((prev) => !prev)}>☰</button>
      <div className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">B</div>
          <div>
            <div className="logo-text">BiaShara Pro</div>
            <div className="logo-sub">By Nadil</div>
          </div>
        </div>
        <div className="nav-section">
          <div className="nav-section-label">Home</div>
          <div className={`nav-item${activePage === 'dashboard' ? ' active' : ''}`} onClick={() => handlePageChange('dashboard')}>
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
            Dashboard
          </div>
        </div>
        <div className="nav-section">
          <div className="nav-section-label">Business</div>
          <div className={`nav-item${activePage === 'sales' ? ' active' : ''}`} onClick={() => handlePageChange('sales')}>
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
            Sales
            <span className="nav-badge">12</span>
          </div>
          <div className={`nav-item${activePage === 'expenses' ? ' active' : ''}`} onClick={() => handlePageChange('expenses')}>
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            Expenses
          </div>
          <div className={`nav-item${activePage === 'stock' ? ' active' : ''}`} onClick={() => handlePageChange('stock')}>
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>
            Stock / Inventory
          </div>
          <div className={`nav-item${activePage === 'debtors' ? ' active' : ''}`} onClick={() => handlePageChange('debtors')}>
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
            Debtors
          </div>
        </div>
        <div className="nav-section">
          <div className="nav-section-label">Reports</div>
          <div className={`nav-item${activePage === 'reports' ? ' active' : ''}`} onClick={() => handlePageChange('reports')}>
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
            All Reports
          </div>
          <div className={`nav-item${activePage === 'history' ? ' active' : ''}`} onClick={() => handlePageChange('history')}>
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            History
          </div>
        </div>
        <div className="nav-section">
          <div className="nav-section-label">Settings</div>
          <div className={`nav-item${activePage === 'settings' ? ' active' : ''}`} onClick={() => handlePageChange('settings')}>
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M4.93 19.07l1.41-1.41M19.07 19.07l-1.41-1.41M12 2v2M12 20v2M2 12h2M20 12h2"/></svg>
            Settings
          </div>
        </div>
        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">AM</div>
            <div>
              <div className="user-name">Ali Mwangi</div>
              <div className="user-role">General Manager</div>
            </div>
            <svg style={{ marginLeft: 'auto', color: 'var(--text3)', width: 16, height: 16 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
      </div>
      <div className="sidebar-overlay" style={{ display: sidebarOpen ? 'block' : 'none', opacity: sidebarOpen ? 1 : 0 }} onClick={() => setSidebarOpen(false)} />
      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            <div className="page-title">{pageTitles[activePage]}</div>
            <div className="topbar-date">{currentDate}</div>
          </div>
          <div className="topbar-right">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input className="search-input" placeholder="Search..." value={salesFilter} onChange={(e) => setSalesFilter(e.target.value)} />
            </div>
            <button className="topbar-btn" onClick={() => showToast('Changer: Only 3 remaining! Buy more.', 'error')}>
              🔔
              <div className="notif-dot" />
            </button>
            <button className="topbar-btn" onClick={() => handlePageChange('settings')}>⚙️</button>
          </div>
        </header>
        <div className="content">
          <div className={`page${activePage === 'dashboard' ? ' active' : ''}`}>
            <div className="kpi-grid">
              <div className="kpi-card blue" onClick={() => handlePageChange('sales')}>
                <div className="kpi-icon">💰</div>
                <div className="kpi-label">Today's sales</div>
                <div className="kpi-value">{formatCurrency(totals.totalSales)}</div>
                <div className="kpi-change up">▲ 12.5% <span className="kpi-sub">last month</span></div>
                {renderSpark(sparkData.sales, 'var(--accent)')}
              </div>
              <div className="kpi-card red" onClick={() => handlePageChange('expenses')}>
                <div className="kpi-icon" style={{ background: 'rgba(247,95,108,0.15)', color: 'var(--red)' }}>📉</div>
                <div className="kpi-label">Expenses</div>
                <div className="kpi-value">{formatCurrency(totals.totalExpenses)}</div>
                <div className="kpi-change up">▲ 8.2% <span className="kpi-sub">last month</span></div>
                {renderSpark(sparkData.exp, 'var(--red)')}
              </div>
              <div className="kpi-card green">
                <div className="kpi-icon">📊</div>
                <div className="kpi-label">Net Profit</div>
                <div className="kpi-value">{formatCurrency(totals.totalProfit)}</div>
                <div className="kpi-change up">▲ 21.3% <span className="kpi-sub">last month</span></div>
                {renderSpark(sparkData.profit, 'var(--green)')}
              </div>
              <div className="kpi-card purple" onClick={() => handlePageChange('stock')}>
                <div className="kpi-icon">📦</div>
                <div className="kpi-label">Store value</div>
                <div className="kpi-value">{formatCurrency(totals.totalValue)}</div>
                <div className="kpi-change up">▲ 5.4% <span className="kpi-sub">last month</span></div>
                {renderSpark(sparkData.stock, 'var(--purple)')}
              </div>
            </div>
            <div className="grid-3">
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">Trend of Profits and Expenses</div>
                    <div className="card-subtitle">Last 6 Months</div>
                  </div>
                  <div className="chart-tabs">
                    {['weekly', 'monthly', 'yearly'].map((period) => (
                      <button key={period} className={`chart-tab${chartPeriod === period ? ' active' : ''}`} onClick={() => setChartPeriod(period)}>{period.charAt(0).toUpperCase() + period.slice(1)}</button>
                    ))}
                  </div>
                </div>
                <div className="card-body">
                  <div className="chart-wrap"><canvas ref={chartRef} id="mainChart" /></div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">⚠️ Stock Alerts</div>
                    <span className="view-all" onClick={() => handlePageChange('stock')}>View All</span>
                  </div>
                  <div className="card-body" style={{ paddingTop: 12 }}>
                    {stock.filter((item) => item.qty <= item.min).slice(0, 4).map((item) => (
                      <div key={item._id || item.id} className={`alert-item ${item.qty === 0 ? 'danger' : 'warning'}`}>
                        <div className="alert-dot" />
                        <div className="alert-info">
                          <div className="alert-name">{item.name}</div>
                          <div className="alert-desc">{item.qty === 0 ? 'Sold out' : 'Below standard level'}</div>
                        </div>
                        <div className="alert-qty">Remaining: {item.qty}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card">
                  <div className="card-header"><div className="card-title">📦 Store overview</div></div>
                  <div className="card-body">
                    <div className="prog-item">
                      <div className="prog-header"><span className="prog-name">All Products</span><span className="prog-val">{stock.length}</span></div>
                      <div className="prog-track"><div className="prog-fill" style={{ width: '100%', background: 'linear-gradient(90deg,var(--accent),var(--accent2))' }} /></div>
                    </div>
                    <div className="prog-item">
                      <div className="prog-header"><span className="prog-name">Low Stock</span><span className="prog-val" style={{ color: 'var(--amber)' }}>{stock.filter((item) => item.qty <= item.min && item.qty > 0).length}</span></div>
                      <div className="prog-track"><div className="prog-fill" style={{ width: `${Math.min(100, stock.filter((item) => item.qty <= item.min && item.qty > 0).length * 10)}%`, background: 'var(--amber)' }} /></div>
                    </div>
                    <div className="prog-item">
                      <div className="prog-header"><span className="prog-name">Almost Sold Out</span><span className="prog-val" style={{ color: 'var(--red)' }}>{stock.filter((item) => item.qty === 0).length}</span></div>
                      <div className="prog-track"><div className="prog-fill" style={{ width: `${Math.min(100, stock.filter((item) => item.qty === 0).length * 10)}%`, background: 'var(--red)' }} /></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid-2">
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">Recent Transactions</div>
                    <div className="card-subtitle">Today, May 2025</div>
                  </div>
                  <span className="view-all" onClick={() => handlePageChange('history')}>View All</span>
                </div>
                <div className="tx-list">
                  {historyItems.slice(0, 6).map((item, index) => (
                    <div key={index} className="tx-item" onClick={() => showToast(item.name, 'info')}>
                      <div className="tx-icon" style={{ background: 'var(--surface2)' }}>{item.icon}</div>
                      <div className="tx-info"><div className="tx-name">{item.name}</div><div className="tx-time">{item.sub}</div></div>
                      <div className="tx-amount" style={{ color: item.color }}>{item.amount}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card">
                <div className="card-header"><div className="card-title">⚡ Quick Actions</div></div>
                <div className="qa-grid">
                  <div className="qa-btn" onClick={() => openModal('saleModal')}><div className="qa-icon">💰</div><div className="qa-label">Add Sale</div></div>
                  <div className="qa-btn" onClick={() => openModal('expenseModal')}><div className="qa-icon">📝</div><div className="qa-label">Add Expense</div></div>
                  <div className="qa-btn" onClick={() => openModal('stockModal')}><div className="qa-icon">📦</div><div className="qa-label">Add Product</div></div>
                  <div className="qa-btn" onClick={() => openModal('debtorModal')}><div className="qa-icon">👤</div><div className="qa-label">Add Debtor</div></div>
                  <div className="qa-btn" onClick={() => handlePageChange('reports')}><div className="qa-icon">📊</div><div className="qa-label">View Reports</div></div>
                  <div className="qa-btn" onClick={() => handlePageChange('debtors')}><div className="qa-icon">💳</div><div className="qa-label">View Debtors</div></div>
                </div>
                <div style={{ padding: '0 24px 20px' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 14 }}>🏆 Top Selling Products</div>
                  {topProducts.map((item, index) => (
                    <div key={item.name} className="prog-item">
                      <div className="prog-header"><span className="prog-name">{item.name}</span><span className="prog-val">{formatCurrency(item.value)}</span></div>
                      <div className="prog-track"><div className="prog-fill" style={{ width: `${Math.round((item.value / (topProducts[0]?.value || 1)) * 100)}%`, background: ['var(--accent)', 'var(--green)', 'var(--purple)', 'var(--amber)'][index] }} /></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className={`page${activePage === 'sales' ? ' active' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 4 }}>Total Sales</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, color: 'var(--green)' }}>{formatCurrency(totals.totalSales)}</div>
              </div>
              <button className="btn btn-primary" onClick={() => openModal('saleModal')}>+ New Sale</button>
            </div>
            <div className="mini-stats">
              <div className="mini-stat"><div className="mini-stat-val" style={{ color: 'var(--green)' }}>{formatCurrency(totals.totalSales)}</div><div className="mini-stat-label">Sales Today</div></div>
              <div className="mini-stat"><div className="mini-stat-val">{sales.length}</div><div className="mini-stat-label">Number of Sales</div></div>
              <div className="mini-stat"><div className="mini-stat-val">{sales.length ? formatCurrency(totals.totalSales / sales.length) : formatCurrency(0)}</div><div className="mini-stat-label">Average Transaction</div></div>
            </div>
            <div className="card">
              <div className="tab-bar">
                {['Today', 'This Week', 'This Month', 'Returned Products'].map((tab, index) => (
                  <div key={tab} className={`tab${index === 0 ? ' active' : ''}`} onClick={() => {}}
                  >{tab}</div>
                ))}
              </div>
              <div className="tab-content active" id="sales-today">
                <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                  <div className="search-wrap" style={{ flex: 1 }}><span className="search-icon">🔍</span><input type="text" className="search-input" placeholder="Search transactions..." style={{ width: '100%' }} value={salesFilter} onChange={(e) => setSalesFilter(e.target.value)} /></div>
                </div>
                <table className="data-table" id="salesTable">
                  <thead><tr><th>#</th><th>Product</th><th>Customer</th><th>Quantity</th><th>Price</th><th>Profit</th><th>Time</th><th>Status</th></tr></thead>
                  <tbody>
                    {filteredSales.map((item, index) => (
                      <tr key={item._id || item.id}>
                        <td style={{ color: 'var(--text3)' }}>{index + 1}</td>
                        <td><strong>{item.product}</strong></td>
                        <td>{item.customer}</td>
                        <td>{item.qty}</td>
                        <td>{formatCurrency(item.price)}</td>
                        <td style={{ color: 'var(--green)' }}>{formatCurrency(item.profit)}</td>
                        <td style={{ color: 'var(--text3)' }}>{item.time}</td>
                        <td><span className={`status-pill ${item.status === 'paid' ? 'paid' : 'pending'}`}>{item.status === 'paid' ? '✓ Paid' : '⏳ Pending'}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className={`page${activePage === 'expenses' ? ' active' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 4 }}>Total expenses</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, color: 'var(--red)' }}>{formatCurrency(totals.totalExpenses)}</div>
              </div>
              <button className="btn btn-primary" onClick={() => openModal('expenseModal')}>+ New Expense</button>
            </div>
            <div className="mini-stats">
              <div className="mini-stat"><div className="mini-stat-val" style={{ color: 'var(--red)' }}>{formatCurrency(totals.totalExpenses)}</div><div className="mini-stat-label">Expenses Today</div></div>
              <div className="mini-stat"><div className="mini-stat-val">{expenses.length}</div><div className="mini-stat-label">Number of Expenses</div></div>
              <div className="mini-stat"><div className="mini-stat-val">{expenses[0]?.cat || 'Expenses'}</div><div className="mini-stat-label">Most Common Type</div></div>
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">Expense List</div></div>
              <div style={{ padding: '20px 24px' }}>
                <table className="data-table" id="expTable">
                  <thead><tr><th>#</th><th>Description</th><th>Type</th><th>Amount</th><th>Entered By</th><th>Date</th></tr></thead>
                  <tbody>
                    {expenses.map((item, index) => (
                      <tr key={item._id || item.id}>
                        <td style={{ color: 'var(--text3)' }}>{index + 1}</td>
                        <td><strong>{item.desc}</strong></td>
                        <td><span className="status-pill pending">{item.cat}</span></td>
                        <td style={{ color: 'var(--red)', fontWeight: 600 }}>{formatCurrency(item.amount)}</td>
                        <td>{item.by}</td>
                        <td style={{ color: 'var(--text3)' }}>{item.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className={`page${activePage === 'stock' ? ' active' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 4 }}>Stock Value</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, color: 'var(--purple)' }}>{formatCurrency(totals.totalValue)}</div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => openModal('stockUpdateModal')}>🔄 Update Stock</button>
                <button className="btn btn-primary" onClick={() => openModal('stockModal')}>+ New Product</button>
              </div>
            </div>
            <div className="mini-stats">
              <div className="mini-stat"><div className="mini-stat-val">{stock.length}</div><div className="mini-stat-label">Total Products</div></div>
              <div className="mini-stat"><div className="mini-stat-val" style={{ color: 'var(--amber)' }}>{stock.filter((item) => item.qty <= item.min && item.qty > 0).length}</div><div className="mini-stat-label">Low Stock</div></div>
              <div className="mini-stat"><div className="mini-stat-val" style={{ color: 'var(--red)' }}>{stock.filter((item) => item.qty === 0).length}</div><div className="mini-stat-label">Out of Stock</div></div>
            </div>
            <div className="card">
              <div className="card-header">
                <div className="card-title">Product List</div>
                <div className="search-wrap"><span className="search-icon">🔍</span><input type="text" className="search-input" placeholder="Search products..." value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} /></div>
              </div>
              <div style={{ padding: '0 24px 24px' }}>
                <table className="data-table" id="stockTable">
                  <thead><tr><th>#</th><th>Product</th><th>Type</th><th>Cost Price</th><th>Selling Price</th><th>Quantity</th><th>Value</th><th>Status</th></tr></thead>
                  <tbody>
                    {filteredStock.map((item, index) => {
                      const status = item.qty === 0 ? 'overdue' : item.qty <= item.min ? 'pending' : 'paid';
                      const statusText = item.qty === 0 ? '❌ Out of Stock' : item.qty <= item.min ? '⚠️ Low' : '✓ Good';
                      return (
                        <tr key={item._id || item.id}>
                          <td style={{ color: 'var(--text3)' }}>{index + 1}</td>
                          <td><strong>{item.name}</strong></td>
                          <td style={{ color: 'var(--text3)' }}>{item.cat}</td>
                          <td>{formatCurrency(item.buy)}</td>
                          <td>{formatCurrency(item.sell)}</td>
                          <td style={{ fontWeight: 600, color: item.qty === 0 ? 'var(--red)' : item.qty <= item.min ? 'var(--amber)' : 'var(--text)' }}>{item.qty}</td>
                          <td>{formatCurrency(item.buy * item.qty)}</td>
                          <td><span className={`status-pill ${status}`}>{statusText}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className={`page${activePage === 'debtors' ? ' active' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 4 }}>Total Debt</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, color: 'var(--red)' }}>{formatCurrency(totals.totalDebt)}</div>
              </div>
              <button className="btn btn-primary" onClick={() => openModal('debtorModal')}>+ New Debtor</button>
            </div>
            <div className="mini-stats">
              <div className="mini-stat"><div className="mini-stat-val" style={{ color: 'var(--red)' }}>{formatCurrency(totals.totalDebt)}</div><div className="mini-stat-label">Total Debt</div></div>
              <div className="mini-stat"><div className="mini-stat-val">{debtors.length}</div><div className="mini-stat-label">Number of Debtors</div></div>
              <div className="mini-stat"><div className="mini-stat-val" style={{ color: 'var(--amber)' }}>{debtors.filter((item) => new Date(item.due) < new Date()).length}</div><div className="mini-stat-label">Overdue Payments</div></div>
            </div>
            <div id="debtorList">
              {debtors.map((d) => {
                const isOverdue = new Date(d.due) < new Date();
                return (
                  <div key={d._id || d.id} className="debtor-card" onClick={() => showToast(`${d.name}: ${formatCurrency(d.amount)} — ${d.phone}`, 'info')}>
                    <div className="debtor-header">
                      <div className="debtor-avatar">{d.initials || d.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}</div>
                      <div style={{ flex: 1 }}>
                        <div className="debtor-name">{d.name}</div>
                        <div className="debtor-phone">{d.phone}</div>
                      </div>
                      <div>
                        <div className="debtor-amount">{formatCurrency(d.amount)}</div>
                        <div className="debtor-date" style={isOverdue ? { color: 'var(--red)' } : {}}>Due: {d.due}{isOverdue ? ' ⚠️' : ''}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{d.note}</div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      <button className="btn btn-success btn-sm" onClick={(event) => { event.stopPropagation(); showToast(`Payment from ${d.name} received!`, 'success'); }}>✓ Pay</button>
                      <button className="btn btn-ghost btn-sm" onClick={(event) => event.stopPropagation()}>📞 Call</button>
                      <button className="btn btn-ghost btn-sm" onClick={(event) => event.stopPropagation()}>✉️ WhatsApp</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={`page${activePage === 'reports' ? ' active' : ''}`}>
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Business Reports</div>
              <div style={{ fontSize: 13, color: 'var(--text3)' }}>Select the report you want to view</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 28 }} className="report-grid">
              {[
                { key: 'pl', icon: '📊', name: 'Profit & Loss', desc: 'Summary of income and expenses' },
                { key: 'stock', icon: '📦', name: 'Stock Value', desc: 'Complete list of products' },
                { key: 'purchases', icon: '🛒', name: 'Purchases & Sales', desc: 'Report of purchases and sales' },
                { key: 'debtors', icon: '👥', name: 'Debtors', desc: 'List of all debts' }
              ].map((item) => (
                <div key={item.key} className="report-card" onClick={() => setReportDetail(item.key)}>
                  <div className="report-icon">{item.icon}</div>
                  <div className="report-name">{item.name}</div>
                  <div className="report-desc">{item.desc}</div>
                </div>
              ))}
            </div>
            {reportDetail && (
              <div className="card" style={{ display: 'block' }} id="reportDetail">
                <div className="card-header">
                  <div className="card-title">{reportDetail === 'pl' ? '📊 Profit & Loss Report' : reportDetail === 'stock' ? '📦 Stock Value Report' : reportDetail === 'purchases' ? '🛒 Purchases & Sales Report' : '👥 Debtors Report'}</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-ghost btn-sm">📥 Pakua PDF</button>
                    <button className="btn btn-ghost btn-sm">📤 Shiriki</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setReportDetail(null)}>✕</button>
                  </div>
                </div>
                <div className="card-body" id="reportDetailBody">{reportContent}</div>
              </div>
            )}
          </div>

          <div className={`page${activePage === 'history' ? ' active' : ''}`}>
            <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Activity History</div>
                <div style={{ fontSize: 13, color: 'var(--text3)' }}>All records of your business</div>
              </div>
            </div>
            <div className="card">
              <div className="tab-bar">
                {['All', 'Sales', 'Expenses', 'Stock'].map((tab) => (<div key={tab} className={`tab${tab === 'All' ? ' active' : ''}`}>{tab}</div>))}
              </div>
              <div className="tab-content active" id="hist-all" style={{ padding: '20px 24px' }}>
                <div>{historyItems.map((item, index) => (
                  <div key={index} className="tx-item" onClick={() => showToast(item.name, 'info')}>
                    <div className="tx-icon" style={{ background: 'var(--surface2)' }}>{item.icon}</div>
                    <div className="tx-info"><div className="tx-name">{item.name}</div><div className="tx-time">{item.sub}</div></div>
                    <div className="tx-amount" style={{ color: item.color }}>{item.amount}</div>
                  </div>
                ))}</div>
              </div>
            </div>
          </div>

          <div className={`page${activePage === 'settings' ? ' active' : ''}`}>
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Settings</div>
              <div style={{ fontSize: 13, color: 'var(--text3)' }}>Manage your business system</div>
            </div>
            <div className="grid-2">
              <div className="card">
                <div className="card-header"><div className="card-title">🏢 Business Information</div></div>
                <div className="card-body">
                  <div className="form-group"><label className="form-label">Business Name</label><input className="form-input" defaultValue="BiaShara Pro Ltd" placeholder="Business name" /></div>
                  <div className="form-group"><label className="form-label">Phone</label><input className="form-input" defaultValue="+255 754 123 456" placeholder="Phone number" /></div>
                  <div className="form-group"><label className="form-label">Address</label><input className="form-input" defaultValue="Dar es Salaam, Tanzania" placeholder="Address" /></div>
                  <div className="form-group"><label className="form-label">Currency</label>
                    <select className="form-select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                      <option value="TSH — Tanzanian Shilling">TSH — Tanzanian Shilling</option>
                      <option value="USD — US Dollar">USD — US Dollar</option>
                      <option value="KES — Kenyan Shilling">KES — Kenyan Shilling</option>
                    </select>
                  </div>
                  <button className="btn btn-primary" onClick={() => showToast('Settings saved!', 'success')}>Save Changes</button>
                </div>
              </div>
              <div className="card">
                <div className="card-header"><div className="card-title">👤 User Account</div></div>
                <div className="card-body">
                  <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" defaultValue="Ali Mwangi" placeholder="Your name" /></div>
                  <div className="form-group"><label className="form-label">Email</label><input className="form-input" defaultValue="ali@biashara.co.tz" placeholder="Your email" /></div>
                  <div className="form-group"><label className="form-label">New Password</label><input className="form-input" type="password" placeholder="Enter new password" /></div>
                  <div className="form-group"><label className="form-label">Confirm Password</label><input className="form-input" type="password" placeholder="Confirm password" /></div>
                  <button className="btn btn-primary" onClick={() => showToast('Account updated!', 'success')}>Update Account</button>
                </div>
              </div>
              <div className="card">
                <div className="card-header"><div className="card-title">🔔 Notifications & Alerts</div></div>
                <div className="card-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {[
                      { label: 'Low Stock Alerts', description: 'Notify when stock reaches minimum level', checked: true },
                      { label: 'Daily Report', description: 'Send report every evening at 8 PM', checked: false },
                      { label: 'Debt Alerts', description: 'Reminder to collect debts', checked: true },
                      { label: 'Alert Sound', description: 'Play sound when alert is triggered', checked: true }
                    ].map((item) => (
                      <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div><div style={{ fontSize: 13, fontWeight: 500 }}>{item.label}</div><div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{item.description}</div></div>
                        <input type="checkbox" defaultChecked={item.checked} style={{ width: 18, height: 18, cursor: 'pointer' }} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="card">
                <div className="card-header"><div className="card-title">🔒 Security</div></div>
                <div className="card-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <button className="btn btn-ghost" style={{ justifyContent: 'flex-start', gap: 10 }}>🔑 Change Password</button>
                    <button className="btn btn-ghost" style={{ justifyContent: 'flex-start', gap: 10 }}>📱 System PIN</button>
                    <button className="btn btn-ghost" style={{ justifyContent: 'flex-start', gap: 10 }}>📋 Login History</button>
                    <button className="btn btn-ghost" style={{ justifyContent: 'flex-start', gap: 10 }}>💾 Backup Data</button>
                    <button className="btn btn-danger" style={{ justifyContent: 'flex-start', gap: 10 }} onClick={() => showToast('Please confirm first', 'error')}>🚪 Logout</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {modalOpen === 'saleModal' && (
        <div className="modal-overlay open">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">💰 Add New Sale</div>
              <div className="modal-close" onClick={closeModal}>✕</div>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Product</label>
                  <select className="form-select" value={saleForm.product} onChange={(e) => setSaleForm((prev) => ({ ...prev, product: e.target.value }))}>
                    <option value="">-- Select Product --</option>
                    {stock.map((item) => (<option key={item._id || item.id} value={item.name}>{item.name} — {formatCurrency(item.sell)}</option>))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Quantity</label>
                  <input className="form-input" type="number" min="1" value={saleForm.qty} onChange={(e) => setSaleForm((prev) => ({ ...prev, qty: Number(e.target.value) }))} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Bei ya Kuuza (TSH)</label>
                  <input className="form-input" type="number" value={saleForm.price} onChange={(e) => setSaleForm((prev) => ({ ...prev, price: Number(e.target.value) }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Total</label>
                  <input className="form-input" readOnly value={formatCurrency((saleForm.qty || 0) * (saleForm.price || 0))} style={{ background: 'var(--bg3)' }} />
                </div>
              </div>
              <div className="form-group"><label className="form-label">Customer Name (Optional)</label><input className="form-input" value={saleForm.customer} onChange={(e) => setSaleForm((prev) => ({ ...prev, customer: e.target.value }))} placeholder="Buyer name" /></div>
              <div className="form-group"><label className="form-label">Payment Method</label><select className="form-select" value={saleForm.payment} onChange={(e) => setSaleForm((prev) => ({ ...prev, payment: e.target.value }))}><option>Cash</option><option>M-Pesa</option><option>Tigo Pesa</option><option>Airtel Money</option><option>Bank</option><option>Credit (Loan)</option></select></div>
              <div className="form-group"><label className="form-label">Notes</label><textarea className="form-textarea" value={saleForm.note} onChange={(e) => setSaleForm((prev) => ({ ...prev, note: e.target.value }))} placeholder="Additional details..." /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaleSubmit}>💾 Save Sale</button>
            </div>
          </div>
        </div>
      )}

      {modalOpen === 'expenseModal' && (
        <div className="modal-overlay open">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">📝 Add New Expense</div>
              <div className="modal-close" onClick={closeModal}>✕</div>
            </div>
            <div className="modal-body">
              <div className="form-group"><label className="form-label">Expense Description</label><input className="form-input" value={expenseForm.desc} onChange={(e) => setExpenseForm((prev) => ({ ...prev, desc: e.target.value }))} placeholder="Example: Transport, Meals, Equipment..." /></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Amount (TSH)</label><input className="form-input" type="number" value={expenseForm.amount} onChange={(e) => setExpenseForm((prev) => ({ ...prev, amount: Number(e.target.value) }))} placeholder="0" /></div>
                <div className="form-group"><label className="form-label">Expense Type</label><select className="form-select" value={expenseForm.cat} onChange={(e) => setExpenseForm((prev) => ({ ...prev, cat: e.target.value }))}><option>Business Equipment</option><option>Transportation</option><option>Electricity / Water</option><option>Rent / Lease</option><option>Salary</option><option>Food</option><option>Maintenance</option><option>Other</option></select></div>
              </div>
              <div className="form-group"><label className="form-label">Date</label><input className="form-input" type="date" value={expenseForm.date} onChange={(e) => setExpenseForm((prev) => ({ ...prev, date: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Additional Details</label><textarea className="form-textarea" value={expenseForm.note} onChange={(e) => setExpenseForm((prev) => ({ ...prev, note: e.target.value }))} placeholder="Additional details..." /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleExpenseSubmit}>💾 Save Expense</button>
            </div>
          </div>
        </div>
      )}

      {modalOpen === 'stockModal' && (
        <div className="modal-overlay open">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">📦 Add New Product</div>
              <div className="modal-close" onClick={closeModal}>✕</div>
            </div>
            <div className="modal-body">
              <div className="form-group"><label className="form-label">Product Name</label><input className="form-input" value={stockForm.name} onChange={(e) => setStockForm((prev) => ({ ...prev, name: e.target.value }))} placeholder="Example: Samsung Charger USB-C" /></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Product Type</label><select className="form-select" value={stockForm.cat} onChange={(e) => setStockForm((prev) => ({ ...prev, cat: e.target.value }))}><option>Phone Accessories</option><option>Accessories</option><option>Electronics</option><option>Clothing</option><option>Food</option><option>Other</option></select></div>
                <div className="form-group"><label className="form-label">Initial Quantity</label><input className="form-input" type="number" min="0" value={stockForm.qty} onChange={(e) => setStockForm((prev) => ({ ...prev, qty: Number(e.target.value) }))} placeholder="0" /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Cost Price (TSH)</label><input className="form-input" type="number" value={stockForm.buy} onChange={(e) => setStockForm((prev) => ({ ...prev, buy: Number(e.target.value) }))} placeholder="0" /></div>
                <div className="form-group"><label className="form-label">Bei ya Kuuza (TSH)</label><input className="form-input" type="number" value={stockForm.sell} onChange={(e) => setStockForm((prev) => ({ ...prev, sell: Number(e.target.value) }))} placeholder="0" /></div>
              </div>
              <div className="form-group"><label className="form-label">Minimum Level (Alert)</label><input className="form-input" type="number" value={stockForm.min} onChange={(e) => setStockForm((prev) => ({ ...prev, min: Number(e.target.value) }))} placeholder="5" /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleStockSubmit}>💾 Save Product</button>
            </div>
          </div>
        </div>
      )}

      {modalOpen === 'debtorModal' && (
        <div className="modal-overlay open">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">👤 Add New Debtor</div>
              <div className="modal-close" onClick={closeModal}>✕</div>
            </div>
            <div className="modal-body">
              <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={debtorForm.name} onChange={(e) => setDebtorForm((prev) => ({ ...prev, name: e.target.value }))} placeholder="Debtor name" /></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Phone Number</label><input className="form-input" value={debtorForm.phone} onChange={(e) => setDebtorForm((prev) => ({ ...prev, phone: e.target.value }))} placeholder="+255 ..." /></div>
                <div className="form-group"><label className="form-label">Debt Amount (TSH)</label><input className="form-input" type="number" value={debtorForm.amount} onChange={(e) => setDebtorForm((prev) => ({ ...prev, amount: Number(e.target.value) }))} placeholder="0" /></div>
              </div>
              <div className="form-group"><label className="form-label">Payment Due Date</label><input className="form-input" type="date" value={debtorForm.due} onChange={(e) => setDebtorForm((prev) => ({ ...prev, due: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Products / Details</label><textarea className="form-textarea" value={debtorForm.note} onChange={(e) => setDebtorForm((prev) => ({ ...prev, note: e.target.value }))} placeholder="Products purchased or debt details..." /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleDebtorSubmit}>💾 Save Debtor</button>
            </div>
          </div>
        </div>
      )}

      {modalOpen === 'stockUpdateModal' && (
        <div className="modal-overlay open">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">🔄 Update Stock</div>
              <div className="modal-close" onClick={closeModal}>✕</div>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Select Product</label>
                <select className="form-select" value={stockUpdateForm.productId} onChange={(e) => setStockUpdateForm((prev) => ({ ...prev, productId: e.target.value }))}>
                  {stock.map((item) => (<option key={item._id || item.id} value={item._id}>{item.name}</option>))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Update Type</label>
                  <select className="form-select" value={stockUpdateForm.type} onChange={(e) => setStockUpdateForm((prev) => ({ ...prev, type: e.target.value }))}>
                    <option value="add">Add Stock</option>
                    <option value="reduce">Reduce Stock</option>
                    <option value="correct">Correct Quantity</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Quantity</label>
                  <input className="form-input" type="number" min="0" value={stockUpdateForm.qty} onChange={(e) => setStockUpdateForm((prev) => ({ ...prev, qty: Number(e.target.value) }))} placeholder="0" />
                </div>
              </div>
              <div className="form-group"><label className="form-label">Reason</label><textarea className="form-textarea" value={stockUpdateForm.reason} onChange={(e) => setStockUpdateForm((prev) => ({ ...prev, reason: e.target.value }))} placeholder="Reason for updating stock..." /></div>
              {selectedStockProduct && <div className="form-group"><label className="form-label">Current Quantity</label><input className="form-input" readOnly value={selectedStockProduct.qty} /></div>}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleStockUpdate}>💾 Update</button>
            </div>
          </div>
        </div>
      )}

      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}><span>{toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : 'ℹ️'}</span><span>{toast.message}</span></div>
        ))}
      </div>
    </div>
  );
}

export default App;
