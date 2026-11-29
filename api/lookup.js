export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');

    if (req.method !== 'GET') {
        return res.status(405).json({
            error: 'Method Not Allowed'
        });
    }

    const { number } = req.query;

    if (!number) {
        return res.status(400).json({
            error: 'Number missing'
        });
    }

    try {
        const url = `https://heartxosint.com/api/num?key=teamalone&number=${encodeURIComponent(number)}`;

        const response = await fetch(url);

        if (!response.ok) {
            return res.status(502).json({
                error: 'API request failed'
            });
        }

        const data = await response.json();

        // Remove old credit / developer metadata
        delete data.developer;
        delete data.credit;
        delete data.cached_at;

        // Aerivue branding
        data.by = '@aerivue';
        data.channel = 'https://t.me/pvthex';

        return res.status(200).json(data);

    } catch (err) {
        return res.status(500).json({
            error: 'Server Error'
        });
    }
}
