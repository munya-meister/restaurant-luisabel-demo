import { getDb, send } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  const { name, phone, address, notes, items } = req.body || {};
  if (!name?.trim() || !phone?.trim() || !Array.isArray(items) || items.length === 0) {
    return send(res, 400, { error: 'Name, phone and at least one menu item are required.' });
  }
  if (items.length > 30) return send(res, 400, { error: 'Too many different items.' });
  try {
    const sql = getDb();
    const ids = [...new Set(items.map(item => Number(item.id)).filter(Number.isInteger))];
    const menu = await sql`SELECT id, name, price FROM menu_items WHERE available = true AND id = ANY(${ids})`;
    const byId = new Map(menu.map(item => [Number(item.id), item]));
    const cleanItems = [];
    for (const requested of items) {
      const product = byId.get(Number(requested.id));
      const qty = Number(requested.qty);
      if (!product || !Number.isInteger(qty) || qty < 1 || qty > 50) {
        return send(res, 400, { error: 'One or more selected menu items are unavailable or invalid.' });
      }
      cleanItems.push({ id: Number(product.id), name: product.name, price: Number(product.price), qty });
    }
    const total = cleanItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const [order] = await sql`INSERT INTO orders (customer_name, phone, delivery_address, notes, items, total, status) VALUES (${name.trim()}, ${phone.trim()}, ${(address || '').trim()}, ${(notes || '').trim()}, ${JSON.stringify(cleanItems)}::jsonb, ${total}, 'new') RETURNING id, created_at`;
    return send(res, 201, { message: 'Order received.', orderId: order.id, createdAt: order.created_at, total });
  } catch (error) {
    return send(res, 500, { error: 'We could not submit the order. Please try again or contact the restaurant.' });
  }
}
