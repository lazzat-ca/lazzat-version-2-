import { kv } from '@vercel/kv';

export const config = {
  runtime: 'edge',
};

const ADMIN_KV_KEY = 'admin-credentials';

async function parseJSON(req: Request): Promise<any> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export default async function handler(req: Request): Promise<Response> {
  const { method } = req as any;

  // Initialize admin credentials if not set
  if (method === 'POST') {
    const body = await parseJSON(req);
    if (!body || !body.email || !body.password) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing fields' }), { status: 400 });
    }
    // Only allow setting if not already set
    const existing = await kv.get(ADMIN_KV_KEY);
    if (existing) {
      return new Response(JSON.stringify({ ok: false, error: 'Admin already set' }), { status: 403 });
    }
    await kv.set(ADMIN_KV_KEY, { email: body.email, password: body.password });
    return new Response(JSON.stringify({ ok: true }), { status: 201 });
  }

  // Login
  if (method === 'PUT') {
    const body = await parseJSON(req);
    if (!body || !body.email || !body.password) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing fields' }), { status: 400 });
    }
    const creds = (await kv.get(ADMIN_KV_KEY)) as { email: string; password: string } | null;
    if (!creds || creds.email !== body.email || creds.password !== body.password) {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid credentials' }), { status: 401 });
    }
    // Return a simple session token (for demo; use JWT in production)
    return new Response(JSON.stringify({ ok: true, token: 'admin-session' }), { status: 200 });
  }

  // Change password
  if (method === 'PATCH') {
    const body = await parseJSON(req);
    if (!body || !body.email || !body.oldPassword || !body.newPassword) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing fields' }), { status: 400 });
    }
    const creds = (await kv.get(ADMIN_KV_KEY)) as { email: string; password: string } | null;
    if (!creds || creds.email !== body.email || creds.password !== body.oldPassword) {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid credentials' }), { status: 401 });
    }
    await kv.set(ADMIN_KV_KEY, { email: body.email, password: body.newPassword });
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }

  return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), { status: 405 });
}
