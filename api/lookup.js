export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { number } = req.query;

    if (!number) {
        return res.status(400).json({ error: 'Number missing' });
    }

    try {
        const url = `https://heartxosint.com/api/num?key=teamalone&number=${encodeURIComponent(number)}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json',
                'Accept-Language': 'en-US,en;q=0.9',
            },
            // timeout protection
            signal: AbortSignal.timeout(10000)
        });

        const text = await response.text();

        // Debug ke liye (baad mein hata dena)
        if (!response.ok) {
            return res.status(502).json({
                error: 'API request failed',
                status: response.status,
                body: text.slice(0, 300)
            });
        }

        let data;
        try {
            data = JSON.parse(text);
        } catch (e) {
            return res.status(502).json({
                error: 'Invalid JSON from upstream',
                body: text.slice(0, 300)
            });
        }

        // Clean
        delete data.developer;
        delete data.credit;
        delete data.cached_at;

        // Branding
        data.by = '@aerivue';
        data.channel = 'https://t.me/pvthex';

        return res.status(200).json(data);

    } catch (err) {
        return res.status(500).json({
            error: 'Server Error',
            message: err.message
        });
    }
}
