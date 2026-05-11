
import { put } from '@vercel/blob';
import { kv } from '@vercel/kv';

export const config = {
  runtime: 'edge',
};

const MENU_KV_KEY = 'menu-items';


async function parseJSON(req: Request): Promise<any> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export default async function handler(req: Request): Promise<Response> {
  const { method } = req as any;

  // GET: List all menu items
  if (method === 'GET') {
    const menu = (await kv.get(MENU_KV_KEY)) as MenuItem[] | null;
    return new Response(JSON.stringify({ ok: true, data: menu || [] }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // POST: Create a new menu item
  if (method === 'POST') {
    const body = await parseJSON(req);
    if (!body || !body.name || !body.category || !body.description || !body.price) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing fields' }), { status: 400 });
    }
    // Validate image (optional)
    let imageUrl = body.image || '';
    if (body.imageFile) {
      const { name, type, base64 } = body.imageFile;
      if (!['image/png', 'image/jpeg'].includes(type)) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid image format' }), { status: 400 });
      }
      const buffer = Buffer.from(base64, 'base64');
      if (buffer.length > 40 * 1024) {
        return new Response(JSON.stringify({ ok: false, error: 'Image too large' }), { status: 400 });
      }
      const blob = await put(`menu-images/${Date.now()}-${name}`, buffer, { contentType: type, access: 'public' });
      imageUrl = blob.url;
    }
    const menu = ((await kv.get(MENU_KV_KEY)) as MenuItem[] | null) || [];
    const newItem: MenuItem = {
      id: Date.now(),
      name: body.name,
      category: body.category,
      description: body.description,
      price: body.price,
      image: imageUrl,
      allergens: body.allergens || [],
      dietary: body.dietary || [],
      flavors: body.flavors || [],
      heatLevel: body.heatLevel || 0,
      // Add other fields as needed
    };
    menu.push(newItem);
    await kv.set(MENU_KV_KEY, menu);
    return new Response(JSON.stringify({ ok: true, item: newItem }), { status: 201 });
  }

  // PUT: Update a menu item
  if (method === 'PUT') {
    const body = await parseJSON(req);
    if (!body || !body.id) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing id' }), { status: 400 });
    }
    let menu = ((await kv.get(MENU_KV_KEY)) as MenuItem[] | null) || [];
    const idx = menu.findIndex((item: any) => item.id === body.id);
    if (idx === -1) {
      return new Response(JSON.stringify({ ok: false, error: 'Item not found' }), { status: 404 });
    }
    let imageUrl = menu[idx].image;
    if (body.imageFile) {
      const { name, type, base64 } = body.imageFile;
      if (!['image/png', 'image/jpeg'].includes(type)) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid image format' }), { status: 400 });
      }
      const buffer = Buffer.from(base64, 'base64');
      if (buffer.length > 40 * 1024) {
        return new Response(JSON.stringify({ ok: false, error: 'Image too large' }), { status: 400 });
      }
      const blob = await put(`menu-images/${Date.now()}-${name}`, buffer, { contentType: type, access: 'public' });
      imageUrl = blob.url;
    }
    menu[idx] = {
      ...menu[idx],
      ...body,
      image: imageUrl,
      allergens: body.allergens || menu[idx].allergens || [],
      dietary: body.dietary || menu[idx].dietary || [],
      flavors: body.flavors || menu[idx].flavors || [],
      heatLevel: body.heatLevel ?? menu[idx].heatLevel ?? 0,
    };
    await kv.set(MENU_KV_KEY, menu);
    return new Response(JSON.stringify({ ok: true, item: menu[idx] }), { status: 200 });
  }

  // DELETE: Remove a menu item
  if (method === 'DELETE') {
    const body = await parseJSON(req);
    if (!body || !body.id) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing id' }), { status: 400 });
    }
    let menu = ((await kv.get(MENU_KV_KEY)) as MenuItem[] | null) || [];
    menu = menu.filter((item: any) => item.id !== body.id);
    await kv.set(MENU_KV_KEY, menu);
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }

  return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), { status: 405 });

}

// MenuItem type for type safety
type MenuItem = {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  image: string;
  allergens?: string[];
  dietary?: string[];
  flavors?: string[];
  heatLevel?: number;
};

