import bcrypt from 'bcryptjs';
import { createSession } from '../_lib/auth.js';
import { send } from '../_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  const { password } = req.body || {};
  if (!process.env.ADMIN_PASSWORD_HASH || !process.env.ADMIN_SESSION_SECRET) {
    return send(res, 503, { error: 'Admin login has not been configured.' });
  }
  const valid = typeof password === 'string' && await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH);
  if (!valid) return send(res, 401, { error: 'Incorrect password.' });
  return send(res, 200, { token: await createSession() });
}
