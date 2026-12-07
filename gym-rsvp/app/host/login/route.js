import { BASE } from '@/lib/paths';
import { COOKIE, token, same } from '../auth';

export const dynamic = 'force-dynamic';

// Plain form POST. Uses relative redirects so it works behind the jonschafer.com rewrite.
export async function POST(req) {
  const pass = process.env.HOST_PASSCODE;
  const form = await req.formData();
  const tried = String(form.get('passcode') || '').trim();
  if (pass && same(token(tried), token(pass))) {
    const cookie = `${COOKIE}=${token(pass)}; Path=${BASE}/host; Max-Age=${60 * 60 * 24 * 180}; HttpOnly; Secure; SameSite=Lax`;
    return new Response(null, { status: 303, headers: { Location: `${BASE}/host`, 'Set-Cookie': cookie } });
  }
  return new Response(null, { status: 303, headers: { Location: `${BASE}/host?wrong=1` } });
}
