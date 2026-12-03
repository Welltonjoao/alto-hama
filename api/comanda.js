import { generateComandaTicket } from '../server/baristaEngine.mjs';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    return;
  }
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  res.status(200).json(generateComandaTicket(body));
}
