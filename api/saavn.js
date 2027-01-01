// Optional Vercel Serverless Function: same-origin Saavn proxy for Saaz.
// Deploy the app on Vercel (or point /api/saavn at this handler) to enable
// JioSaavn catalog results without browser CORS / DNS failures.
// On static GitHub Pages this endpoint does not exist and Saaz falls back
// silently to Audius + Internet Archive + Local MP3.

const UPSTREAM = 'https://jiosaavn-api-privatecvc2.vercel.app';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.setHeader('Access-Control-Allow-Origin', '*');

  const q = String((req.query && req.query.q) || '').trim();
  const page = Math.max(1, Math.min(50, parseInt(req.query && req.query.page, 10) || 1));
  const limit = Math.max(1, Math.min(50, parseInt(req.query && req.query.limit, 10) || 30));

  if (!q) return res.status(200).json({ results: [] });

  const target = UPSTREAM + '/search/songs?query=' + encodeURIComponent(q) +
    '&page=' + page + '&limit=' + limit;

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    const upstream = await fetch(target, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!upstream.ok) return res.status(502).json({ results: [] });
    const data = await upstream.json();
    return res.status(200).json(data && typeof data === 'object' ? data : { results: [] });
  } catch (e) {
    return res.status(502).json({ results: [] });
  }
};
