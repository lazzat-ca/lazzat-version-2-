import { kv } from '@vercel/kv';

export const config = {
  runtime: 'edge',
};

const CATEGORY_KV_KEY = 'menu-categories';

async function parseJSON(req) {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export default async function handler(req) {
  const { method } = req;

  // GET: List all categories
  if (method === 'GET') {
    const categories = (await kv.get(CATEGORY_KV_KEY)) as any[] || [];
    return new Response(JSON.stringify({ ok: true, data: categories || [] }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // POST: Add a new category
  if (method === 'POST') {
    const body = await parseJSON(req);
    if (!body || !body.name) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing name' }), { status: 400 });
    }
    const categories = (await kv.get(CATEGORY_KV_KEY)) as any[] || [];
    if (categories.some((cat) => cat.name === body.name)) {
      return new Response(JSON.stringify({ ok: false, error: 'Category exists' }), { status: 400 });
    }
    const newCategory = { id: Date.now(), name: body.name };
    categories.push(newCategory);
    await kv.set(CATEGORY_KV_KEY, categories);
    return new Response(JSON.stringify({ ok: true, category: newCategory }), { status: 201 });
  }

  // PUT: Rename a category
  if (method === 'PUT') {
    const body = await parseJSON(req);
    if (!body || !body.id || !body.newName) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing fields' }), { status: 400 });
    }
    let categories = (await kv.get(CATEGORY_KV_KEY)) as any[] || [];
    const idx = categories.findIndex((cat) => cat.id === body.id);
    if (idx === -1) {
      return new Response(JSON.stringify({ ok: false, error: 'Category not found' }), { status: 404 });
    }
    categories[idx].name = body.newName;
    await kv.set(CATEGORY_KV_KEY, categories);
    return new Response(JSON.stringify({ ok: true, category: categories[idx] }), { status: 200 });
  }

  // DELETE: Remove a category
  if (method === 'DELETE') {
    const body = await parseJSON(req);
    if (!body || !body.id) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing id' }), { status: 400 });
    }
    let categories = (await kv.get(CATEGORY_KV_KEY)) || [];
    categories = categories.filter((cat) => cat.id !== body.id);
    await kv.set(CATEGORY_KV_KEY, categories);
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }

  return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), { status: 405 });
}
