import {
  clearedCookie,
  isOwner,
  isOwnerSignIn,
  json,
  sessionCookie,
} from '../../lib/workshopAuth.mjs';

// The client id is public by design: Google puts it in the sign-in button.
export async function GET(request) {
  return json({
    owner: await isOwner(request, process.env),
    clientId: process.env.GOOGLE_CLIENT_ID ?? null,
  });
}

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const credential = body?.credential;
  if (
    typeof credential !== 'string' ||
    !(await isOwnerSignIn(credential, process.env))
  )
    return json({ owner: false }, 403);
  return json({ owner: true }, 200, {
    'set-cookie': await sessionCookie(process.env),
  });
}

export function DELETE() {
  return json({ owner: false }, 200, { 'set-cookie': clearedCookie });
}
