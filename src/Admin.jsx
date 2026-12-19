import React, { useEffect, useState } from 'react';
import { ArrowLeft, LogOut, RefreshCw, Plus, Package, ClipboardList } from 'lucide-react';
import './admin.css';

const statuses = ['new', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];
const money = value => '$' + Number(value || 0).toFixed(2);

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem('luisabel_admin_token') || '');
  const [password, setPassword] = useState('');
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState({ name: '', category: 'Mains', description: '', price: '', image: '', tag: '' });

  async function request(url, options = {}) {
    const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, ...(options.headers || {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  async function load() {
    if (!token) return;
    setBusy(true); setError('');
    try {
      const [orderData, menuData] = await Promise.all([request('/api/admin/orders'), request('/api/admin/menu')]);
      setOrders(orderData.orders || []); setItems(menuData.items || []);
    } catch (e) { setError(e.message); if (e.message.includes('authentication')) logout(); }
    finally { setBusy(false); }
  }

  useEffect(() => { if (token) load(); }, [token]);

  function logout() {
    sessionStorage.removeItem('luisabel_admin_token'); setToken(''); setOrders([]); setItems([]);
  }

  async function login(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');
      sessionStorage.setItem('luisabel_admin_token', data.token); setToken(data.token); setPassword('');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function updateStatus(id, status) {
    try { await request('/api/admin/orders', { method: 'PATCH', body: JSON.stringify({ id, status }) }); await load(); }
    catch (e) { setError(e.message); }
  }

  async function addItem(e) {
    e.preventDefault();
    try {
      await request('/api/admin/menu', { method: 'POST', body: JSON.stringify({ ...draft, price: Number(draft.price) }) });
      setDraft({ name: '', category: 'Mains', description: '', price: '', image: '', tag: '' }); await load();
    } catch (e) { setError(e.message); }
  }

  async function toggleAvailability(item) {
    try { await request('/api/admin/menu', { method: 'PATCH', body: JSON.stringify({ id: item.id, available: !item.available }) }); await load(); }
    catch (e) { setError(e.message); }
  }

  if (!token) return <main className="admin-login">
    <a className="admin-back" href="/"><ArrowLeft size={16}/> Back to website</a>
    <form className="admin-login-card" onSubmit={login}>
      <div className="admin-mark">L</div><p className="admin-eyebrow">RESTAURANT LUISABEL</p><h1>Admin sign in</h1>
      <p>Sign in to manage menu items and incoming orders.</p>
      <label>Admin password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required /></label>
      {error && <div className="admin-error">{error}</div>}
      <button className="admin-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      <small>Admin access is available only after the server environment is configured.</small>
    </form>
  </main>;

  return <main className="admin-shell">
    <header className="admin-top"><a className="admin-brand" href="/">LUISABEL <small>ADMIN</small></a><div><button className="admin-refresh" onClick={load}><RefreshCw size={15}/> Refresh</button><button className="admin-logout" onClick={logout}><LogOut size={15}/> Sign out</button></div></header>
    <section className="admin-content"><div className="admin-heading"><div><p className="admin-eyebrow">RESTAURANT OPERATIONS</p><h1>Dashboard</h1><p>Manage incoming orders and keep the menu up to date.</p></div><span className="admin-live">Connected session</span></div>
      {error && <div className="admin-error">{error}</div>}
      <div className="admin-tabs"><button className={tab === 'orders' ? 'selected' : ''} onClick={() => setTab('orders')}><ClipboardList size={16}/> Orders ({orders.length})</button><button className={tab === 'menu' ? 'selected' : ''} onClick={() => setTab('menu')}><Package size={16}/> Menu ({items.length})</button></div>
      {busy && <p className="admin-muted">Updating dashboard…</p>}
      {tab === 'orders' ? <div className="admin-orders">{orders.length === 0 ? <div className="admin-empty">No orders have been received yet.</div> : orders.map(order => <article className="admin-order" key={order.id}><div className="admin-order-head"><div><b>Order #{order.id}</b><small>{new Date(order.created_at).toLocaleString()}</small></div><strong>{money(order.total)}</strong></div><div className="admin-customer"><b>{order.customer_name}</b><span>{order.phone}</span><span>{order.delivery_address || 'Collection / address not supplied'}</span></div><ul>{(order.items || []).map((item, i) => <li key={i}>{item.qty} × {item.name} <span>{money(item.qty * item.price)}</span></li>)}</ul>{order.notes && <p className="admin-notes">Note: {order.notes}</p>}<label className="admin-status">Order status<select value={order.status} onChange={e => updateStatus(order.id, e.target.value)}>{statuses.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select></label></article>)}</div> : <div className="admin-menu-layout"><form className="admin-add-form" onSubmit={addItem}><h2><Plus size={18}/> Add menu item</h2><label>Dish name<input required value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })}/></label><label>Category<input required value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value })}/></label><label>Description<textarea value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })}/></label><label>Price<input type="number" min="0" step="0.01" required value={draft.price} onChange={e => setDraft({ ...draft, price: e.target.value })}/></label><label>Image URL<input type="url" value={draft.image} onChange={e => setDraft({ ...draft, image: e.target.value })}/></label><label>Tag (optional)<input value={draft.tag} onChange={e => setDraft({ ...draft, tag: e.target.value })}/></label><button className="admin-primary"><Plus size={15}/> Add item</button></form><div className="admin-menu-list">{items.map(item => <article key={item.id}><div><b>{item.name}</b><small>{item.category} · {money(item.price)}</small></div><button onClick={() => toggleAvailability(item)} className={item.available ? 'availability on' : 'availability'}>{item.available ? 'Available' : 'Hidden'}</button></article>)}</div></div>}
    </section>
  </main>;
}
