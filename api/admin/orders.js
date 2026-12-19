import { requireAdmin } from '../_lib/auth.js';
import { getDb, send } from '../_lib/db.js';

export default async function handler(req, res) {
  if (!(await requireAdmin(req))) return send(res, 401, { error: 'Admin authentication required.' });
  try {
    const sql = getDb();
    if (req.method === 'GET') {
      const orders = await sql`SELECT id, customer_name, phone, delivery_address, notes, items, total, status, created_at FROM orders ORDER BY created_at DESC LIMIT 200`;
      return send(res, 200, { orders });
    }
    if (req.method === 'PATCH') {
      const { id, status } = req.body || {};
      if (!Number.isInteger(Number(id)) || !['new', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'].includes(status)) {
        return send(res, 400, { error: 'Invalid order or status.' });
      }
      const rows = await sql`UPDATE orders SET status = ${status}, updated_at = NOW() WHERE id = ${Number(id)} RETURNING id, status`;
      if (!rows.length) return send(res, 404, { error: 'Order not found.' });
      return send(res, 200, { order: rows[0] });
    }
    return send(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    return send(res, 500, { error: 'Order service is unavailable.' });
  }
}
