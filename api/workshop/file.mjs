import { get } from '@vercel/blob';
import { isOwner, json } from '../../lib/workshopAuth.mjs';

// One STL. Stored gzipped and passed on that way, so the browser unpacks it and
// saves a plain .stl. Streamed, because Vercel caps a buffered response at 4.5 MB.
export async function GET(request) {
  if (!(await isOwner(request, process.env)))
    return json({ error: 'sign in' }, 401);
  const query = new URL(request.url).searchParams;
  const id = query.get('id') ?? '';
  const name = query.get('name') ?? '';
  if (!/^[0-9a-f]{64}$/.test(id) || !/^[\w.-]{1,150}\.stl$/i.test(name))
    return json({ error: 'no such file' }, 404);
  const found = await get(`stl/${id}.stl.gz`, { access: 'private' });
  if (!found?.stream) return json({ error: 'no such file' }, 404);
  return new Response(found.stream, {
    headers: {
      'content-type': 'model/stl',
      'content-encoding': 'gzip',
      'content-disposition': `attachment; filename="${name}"`,
      'cache-control': 'private, no-store',
    },
  });
}
