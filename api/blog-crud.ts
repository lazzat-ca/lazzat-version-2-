import { kv } from '@vercel/kv';
import { put } from '@vercel/blob';

export const config = {
  runtime: 'edge',
};

const BLOG_KV_KEY = 'blog-posts';

async function parseJSON(req) {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export default async function handler(req) {
  const { method } = req;

  // GET: List all blog posts
  if (method === 'GET') {
    const blogs = (await kv.get(BLOG_KV_KEY)) as any[] || [];
    return new Response(JSON.stringify({ ok: true, data: blogs || [] }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // POST: Create a new blog post
  if (method === 'POST') {
    const body = await parseJSON(req);
    if (!body || !body.title || !body.content || !body.author) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing fields' }), { status: 400 });
    }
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
      const blob = await put(`blog-images/${Date.now()}-${name}`, buffer, { contentType: type });
      imageUrl = blob.url;
    }
    const blogs = (await kv.get(BLOG_KV_KEY)) as any[] || [];
    const newBlog = {
      id: Date.now(),
      title: body.title,
      content: body.content,
      author: body.author,
      date: new Date().toISOString(),
      image: imageUrl,
      excerpt: body.excerpt || '',
      slug: body.slug || '',
      category: body.category || '',
      readTime: body.readTime || '',
    };
    blogs.push(newBlog);
    await kv.set(BLOG_KV_KEY, blogs);
    return new Response(JSON.stringify({ ok: true, blog: newBlog }), { status: 201 });
  }

  // PUT: Update a blog post
  if (method === 'PUT') {
    const body = await parseJSON(req);
    if (!body || !body.id) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing id' }), { status: 400 });
    }
    let blogs = (await kv.get(BLOG_KV_KEY)) as any[] || [];
    const idx = blogs.findIndex((b) => b.id === body.id);
    if (idx === -1) {
      return new Response(JSON.stringify({ ok: false, error: 'Blog not found' }), { status: 404 });
    }
    let imageUrl = blogs[idx].image;
    if (body.imageFile) {
      const { name, type, base64 } = body.imageFile;
      if (!['image/png', 'image/jpeg'].includes(type)) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid image format' }), { status: 400 });
      }
      const buffer = Buffer.from(base64, 'base64');
      if (buffer.length > 40 * 1024) {
        return new Response(JSON.stringify({ ok: false, error: 'Image too large' }), { status: 400 });
      }
      const blob = await put(`blog-images/${Date.now()}-${name}`, buffer, { contentType: type });
      imageUrl = blob.url;
    }
    blogs[idx] = { ...blogs[idx], ...body, image: imageUrl };
    await kv.set(BLOG_KV_KEY, blogs);
    return new Response(JSON.stringify({ ok: true, blog: blogs[idx] }), { status: 200 });
  }

  // DELETE: Remove a blog post
  if (method === 'DELETE') {
    const body = await parseJSON(req);
    if (!body || !body.id) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing id' }), { status: 400 });
    }
    let blogs = (await kv.get(BLOG_KV_KEY)) || [];
    blogs = blogs.filter((b) => b.id !== body.id);
    await kv.set(BLOG_KV_KEY, blogs);
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }

  return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), { status: 405 });
}
