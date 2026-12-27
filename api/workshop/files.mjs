import { get } from '@vercel/blob';
import { isOwner, json } from '../../lib/workshopAuth.mjs';

// The list of projects and STLs, written by scripts/sync-workshop-stls.mjs.
export async function GET(request) {
  if (!(await isOwner(request, process.env)))
    return json({ error: 'sign in' }, 401);
  const found = await get('manifest.json', {
    access: 'private',
    useCache: false,
  });
  if (!found?.stream) return json({ error: 'nothing synced yet' }, 404);
  const { synced, root, projects } = await new Response(found.stream).json();
  return json({ synced, root, projects });
}
