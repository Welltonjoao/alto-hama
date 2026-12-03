import { computeHouseStatus } from '../server/baristaEngine.mjs';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
  res.status(200).json(computeHouseStatus(new Date()));
}
