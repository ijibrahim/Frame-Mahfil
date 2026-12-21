import { getStore } from '@netlify/blobs';

const KEY = 'generated_images_count';

export default async (req) => {
    const store = getStore('mahfil-frame-stats');
    const headers = {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store'
    };

    if (req.method === 'GET') {
        const raw = await store.get(KEY);
        const total = Number(raw || 0);
        return new Response(JSON.stringify({ total }), { status: 200, headers });
    }

    if (req.method === 'POST') {
        const current = Number((await store.get(KEY)) || 0);
        const next = current + 1;
        await store.set(KEY, String(next));
        return new Response(JSON.stringify({ total: next }), { status: 200, headers });
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
};