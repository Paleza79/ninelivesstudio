// Server-only: never expose the access token through VITE_ variables or responses.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ posts: [] });
  }
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID;
  if (!token || !/^\d+$/.test(userId || '')) return res.status(503).json({ posts: [] });
  try {
    const url = new URL(`https://graph.instagram.com/v27.0/${userId}/media`);
    url.searchParams.set('fields', 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp');
    url.searchParams.set('limit', '12');
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error('Instagram unavailable');
    const result = await response.json();
    if (!Array.isArray(result.data)) throw new Error('Invalid response');
    const posts = result.data.flatMap(post => {
      const image = post.media_type === 'VIDEO' ? post.thumbnail_url : post.media_url;
      try {
        const link = new URL(post.permalink);
        if (!post.id || !image || new URL(image).protocol !== 'https:' ||
            link.protocol !== 'https:' || !['www.instagram.com', 'instagram.com'].includes(link.hostname)) return [];
        return [{ id: String(post.id), image, permalink: link.href,
          caption: typeof post.caption === 'string' ? post.caption.slice(0, 300) : '' }];
      } catch { return []; }
    });
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=900, stale-while-revalidate=60');
    return res.status(200).json({ posts });
  } catch {
    return res.status(502).json({ posts: [] });
  }
}
