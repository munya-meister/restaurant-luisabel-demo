import { getDb, send } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
  try {
    const sql = getDb();
    const rows = await sql`SELECT id, name, category, description, price, image_url AS image, tag, available FROM menu_items WHERE available = true ORDER BY sort_order, id`;
    return send(res, 200, { items: rows });
  } catch (error) {
    return send(res, 500, { error: 'Menu service is not configured or unavailable.' });
  }
}
