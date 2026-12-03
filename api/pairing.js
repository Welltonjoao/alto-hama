import { recommendPairing } from '../server/baristaEngine.mjs';

export default function handler(req, res) {
  const src = req.method === 'POST' && req.body ? req.body : req.query || {};
  res.status(200).json(recommendPairing({ mood: src.mood, profile: src.profile }));
}
