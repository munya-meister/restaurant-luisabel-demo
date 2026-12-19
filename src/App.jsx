import React, { useEffect, useMemo, useState } from 'react';
import Admin from './Admin.jsx';
import { ArrowRight, ShoppingBag, Menu as MenuIcon, X, Plus, Minus, Clock3, MapPin, Phone, Instagram, Facebook, Utensils, ChefHat } from 'lucide-react';

const dishes = [
  { id: 1, name: 'Luisabel Signature Platter', category: 'Signature', price: 18, description: 'A generous selection of grilled favourites, seasonal sides and our house sauce.', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85', tag: 'House favourite' },
  { id: 2, name: 'Herb-Grilled Chicken', category: 'Mains', price: 14, description: 'Tender chicken marinated with garden herbs, citrus and a touch of spice.', image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85', tag: 'Popular' },
  { id: 3, name: 'Slow-Cooked Beef', category: 'Mains', price: 17, description: 'Rich, slow-cooked beef served with comforting sides and fresh greens.', image: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=900&q=85' },
  { id: 4, name: 'Garden Fresh Salad', category: 'Starters', price: 9, description: 'Crisp greens, ripe tomatoes, avocado and a bright house dressing.', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85' },
  { id: 5, name: 'Golden Crispy Bites', category: 'Starters', price: 8, description: 'Crunchy, golden bites made for sharing, with a creamy dipping sauce.', image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=85' },
  { id: 6, name: 'Decadent Chocolate Cake', category: 'Desserts', price: 7, description: 'A rich chocolate slice finished with a silky ganache.', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85' },
  { id: 7, name: 'Fresh Citrus Cooler', category: 'Drinks', price: 5, description: 'A refreshing blend of citrus, mint and sparkling goodness.', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?auto=format&fit=crop&w=900&q=85' },
  { id: 8, name: 'Creamy Passion Dessert', category: 'Desserts', price: 7, description: 'A light, creamy dessert with a bright passion fruit finish.', image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=85' }
];
const categories = ['All', 'Signature', 'Starters', 'Mains', 'Desserts', 'Drinks'];

function RestaurantSite() {
  const [category, setCategory] = useState('All');
  const [menuItems, setMenuItems] = useState(dishes);
  const [orderError, setOrderError] = useState('');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [orderSent, setOrderSent] = useState(false);
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '', notes: '' });
  useEffect(() => { fetch('/api/menu').then(r => r.ok ? r.json() : Promise.reject()).then(data => { if (data.items?.length) setMenuItems(data.items.map(item => ({ ...item, price: Number(item.price) }))); }).catch(() => {}); }, []);
  const visibleDishes = useMemo(() => category === 'All' ? menuItems : menuItems.filter(d => d.category === category), [category, menuItems]);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const add = dish => { setCart(old => { const found = old.find(x => x.id === dish.id); return found ? old.map(x => x.id === dish.id ? { ...x, qty: x.qty + 1 } : x) : [...old, { ...dish, qty: 1 }]; }); setOrderSent(false); };
  const changeQty = (id, delta) => setCart(old => old.map(x => x.id === id ? { ...x, qty: x.qty + delta } : x).filter(x => x.qty > 0));
  const submitOrder = async e => { e.preventDefault(); setOrderError(''); try { const response = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...customer, items: cart.map(item => ({ id: item.id, qty: item.qty })) }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Order could not be submitted.'); setOrderSent(true); } catch (error) { setOrderError(error.message + ' If this is a local preview, configure the database first.'); } };

  return <div className="site-shell">
    <div className="announcement">GOOD FOOD. GOOD COMPANY. GREAT MEMORIES. <span>•</span> OPEN DAILY</div>
    <header className="header">
      <a className="brand" href="#home"><span className="brand-mark"><Utensils size={20}/></span><span><b>LUISABEL</b><small>RESTAURANT & GRILL</small></span></a>
      <nav className={mobileOpen ? 'nav nav-open' : 'nav'}>
        <a href="#home" onClick={() => setMobileOpen(false)}>Home</a><a href="#story" onClick={() => setMobileOpen(false)}>Our story</a><a href="#menu" onClick={() => setMobileOpen(false)}>Menu</a><a href="#visit" onClick={() => setMobileOpen(false)}>Find us</a>
      </nav>
      <div className="header-actions"><button className="cart-button" onClick={() => setCartOpen(true)}><ShoppingBag size={17}/> <span>Order online</span><b>{count}</b></button><button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <MenuIcon/>}</button></div>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-copy"><p className="eyebrow"><span/> WELCOME TO LUISABEL</p><h1>A taste worth<br/><em>sharing.</em></h1><p className="hero-text">Beautifully prepared food, warm hospitality and moments that bring people together. Your table is waiting.</p><div className="hero-buttons"><a className="btn btn-primary" href="#menu">Explore our menu <ArrowRight size={17}/></a><a className="text-link" href="#story">Discover our story</a></div><div className="hero-note"><span className="note-icon"><ChefHat size={18}/></span><span><b>Made with care, served with love</b><small>Fresh ingredients. Memorable flavour.</small></span></div></div>
        <div className="hero-image"><img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=90" alt="Warm restaurant dining room"/><div className="image-stamp"><span>THE LUISABEL</span><b>DINING<br/>EXPERIENCE</b><small>EST. WITH LOVE</small></div></div>
        <div className="hero-bottom"><span>01 — GOOD FOOD, SHARED MOMENTS</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section className="intro section-pad" id="story"><div className="intro-photo"><img src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=85" alt="Restaurant table set for dining"/><span className="photo-caption">A PLACE TO GATHER</span></div><div className="intro-copy"><p className="eyebrow">MORE THAN A MEAL</p><h2>Come hungry.<br/><em>Leave happy.</em></h2><p>At Luisabel, every plate is an invitation to slow down, connect and enjoy the good things. From relaxed lunches to special evenings, we're here to make every visit feel like a little occasion.</p><a className="under-link" href="#menu">A little taste of what we do <ArrowRight size={16}/></a><div className="stats"><div><b>Fresh</b><small>Ingredients</small></div><div><b>Made</b><small>With passion</small></div><div><b>Always</b><small>Welcoming</small></div></div></div></section>

      <section className="menu-section section-pad" id="menu"><div className="section-heading"><div><p className="eyebrow">THE GOOD STUFF</p><h2>Our <em>menu.</em></h2></div><p>Something for every craving.<br/>Find your new favourite.</p></div><div className="filters">{categories.map(c => <button key={c} className={category === c ? 'filter active' : 'filter'} onClick={() => setCategory(c)}>{c}</button>)}</div><div className="dish-grid">{visibleDishes.map(d => <article className="dish-card" key={d.id}><div className="dish-image"><img src={d.image} alt={d.name}/>{d.tag && <span className="dish-tag">{d.tag}</span>}<button className="quick-add" onClick={() => add(d)} aria-label={'Add ' + d.name}><Plus size={18}/></button></div><div className="dish-info"><div><span className="dish-category">{d.category}</span><h3>{d.name}</h3></div><b className="price">${d.price.toFixed(2)}</b><p>{d.description}</p><button className="add-link" onClick={() => add(d)}>Add to order <Plus size={14}/></button></div></article>)}</div></section>

      <section className="feature"><div className="feature-image"><img src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=85" alt="Chef preparing a meal"/></div><div className="feature-copy"><p className="eyebrow">YOUR TABLE, YOUR WAY</p><h2>Good times<br/>are just a few<br/><em>clicks away.</em></h2><p>Planning a cosy dinner or feeding the whole crew? Browse the menu, build your order and send it through in moments.</p><a className="btn btn-light" href="#menu">Order something lovely <ArrowRight size={17}/></a></div></section>

      <section className="visit section-pad" id="visit"><div><p className="eyebrow">COME ON IN</p><h2>We'd love<br/><em>to see you.</em></h2><p className="visit-desc">Drop by for a meal, get in touch or send us an order. We can't wait to welcome you.</p></div><div className="visit-details"><div><MapPin/><span><b>Find us</b><small>Maputo, Mozambique<br/>Exact address to be confirmed</small></span></div><div><Clock3/><span><b>Opening hours</b><small>Daily · Hours to be confirmed</small></span></div><div><Phone/><span><b>Call us</b><small>Contact number to be added</small></span></div></div></section>
    </main>
    <footer className="footer"><a className="brand brand-footer" href="#home"><span className="brand-mark"><Utensils size={19}/></span><span><b>LUISABEL</b><small>RESTAURANT & GRILL</small></span></a><p>Good food. Good company. Great memories.</p><div className="socials"><a href="#visit" aria-label="Instagram"><Instagram/></a><a href="#visit" aria-label="Facebook"><Facebook/></a></div><small>© {new Date().getFullYear()} Restaurant Luisabel · Concept demonstration</small></footer>

    {cartOpen && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setCartOpen(false); }}><aside className="cart-panel"><div className="cart-head"><div><p className="eyebrow">YOUR SELECTION</p><h2>Your <em>order.</em></h2></div><button className="icon-button" onClick={() => setCartOpen(false)}><X/></button></div>{orderSent ? <div className="success-state"><span>✓</span><h3>Order received!</h3><p>Your order request has been saved. The restaurant team can review it in the admin dashboard.</p><button className="btn btn-primary" onClick={() => {setOrderSent(false);setCart([]);setCartOpen(false);}}>Back to menu</button></div> : <>{cart.length === 0 ? <div className="empty-cart"><ShoppingBag size={30}/><h3>Your basket is waiting.</h3><p>Add a few favourites from our menu.</p><button className="under-link" onClick={() => setCartOpen(false)}>Explore the menu <ArrowRight size={15}/></button></div> : <><div className="cart-items">{cart.map(item => <div className="cart-item" key={item.id}><img src={item.image} alt=""/><div className="cart-item-main"><b>{item.name}</b><small>${(item.price * item.qty).toFixed(2)}</small><div className="qty"><button onClick={() => changeQty(item.id,-1)}><Minus size={13}/></button><span>{item.qty}</span><button onClick={() => changeQty(item.id,1)}><Plus size={13}/></button></div></div></div>)}</div><div className="cart-total"><span>Subtotal</span><b>${total.toFixed(2)}</b></div><form className="checkout-form" onSubmit={submitOrder}><h3>Delivery details</h3><input required placeholder="Your name" value={customer.name} onChange={e => setCustomer({...customer,name:e.target.value})}/><input required placeholder="Phone number" value={customer.phone} onChange={e => setCustomer({...customer,phone:e.target.value})}/><input placeholder="Delivery address / collection" value={customer.address} onChange={e => setCustomer({...customer,address:e.target.value})}/><textarea placeholder="Order notes (optional)" value={customer.notes} onChange={e => setCustomer({...customer,notes:e.target.value})}/>{orderError && <p className="order-error">{orderError}</p>}<button className="btn btn-primary full" type="submit">Submit order request <ArrowRight size={16}/></button><small>Order requests are saved securely. Online payment is not enabled in this demo.</small></form></>}</>}</aside></div>}
  </div>;
}
export default function App() {
  return window.location.pathname === '/admin' ? <Admin /> : <RestaurantSite />;
}
