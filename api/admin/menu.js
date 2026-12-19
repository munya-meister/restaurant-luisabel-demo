import { requireAdmin } from '../_lib/auth.js';
import { getDb, send } from '../_lib/db.js';

export default async function handler(req, res) {
  if (!(await requireAdmin(req))) return send(res, 401, { error: 'Admin authentication required.' });
  try {
    const sql = getDb();
    if (req.method === 'GET') {
      const items = await sql`SELECT id, name, category, description, price, image_url AS image, tag, available FROM menu_items ORDER BY sort_order, id`;
      return send(res, 200, { items });
    }
    if (req.method === 'POST') {
      const { name, category, description, price, image, tag } = req.body || {};
      if (!name?.trim() || !category?.trim() || !Number.isFinite(Number(price)) || Number(price) < 0) return send(res, 400, { error: 'Name, category and a valid price are required.' });
      const rows = await sql`INSERT INTO menu_items (name, category, description, price, image_url, tag, available) VALUES (${name.trim()}, ${category.trim()}, ${(description || '').trim()}, ${Number(price)}, ${image || ''}, ${tag || ''}, true) RETURNING id, name, category, description, price, image_url AS image, tag, available`;
      return send(res, 201, { item: rows[0] });
    }
    if (req.method === 'PATCH') {
      const { id, name, category, description, price, image, tag, available } = req.body || {};
      if (!Number.isInteger(Number(id))) return send(res, 400, { error: 'A valid item id is required.' });
      const rows = await sql`UPDATE menu_items SET name = COALESCE(${name ?? null}, name), category = COALESCE(${category ?? null}, category), description = COALESCE(${description ?? null}, description), price = COALESCE(${price === undefined ? null : Number(price)}, price), image_url = COALESCE(${image ?? null}, image_url), tag = COALESCE(${tag ?? null}, tag), available = COALESCE(${available ?? null}, available), updated_at = NOW() WHERE id = ${Number(id)} RETURNING id, name, category, description, price, image_url AS image, tag, available`;
      if (!rows.length) return send(res, 404, { error: 'Menu item not found.' });
      return send(res, 200, { item: rows[0] });
    }
    return send(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    return send(res, 500, { error: 'Menu management is unavailable.' });
  }
}
