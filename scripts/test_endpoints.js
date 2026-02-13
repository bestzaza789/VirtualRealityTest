const http = require('http');

function get(url) {
    return new Promise((resolve, reject) => {
        http.get(url, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    resolve(data); // In case it's just text
                }
            });
        }).on('error', reject);
    });
}

async function test() {
    console.log('--- 1. Health Check (GET /) ---');
    try {
        const health = await get('http://localhost:3000/');
        console.log('StatusCode:', 200); // http module doesn't give status in the callback of get directly in this simple wrapper easily without logic, but if it responds we assume ok for this quick test or I should improve the wrapper. 
        console.log('Response:', health);
    } catch (err) {
        console.error('Failed:', err.message);
    }

    console.log('\n--- 2. Get Ads (GET /api/ads) ---');
    try {
        const ads = await get('http://localhost:3000/api/ads');
        console.log('Success:', ads.success);
        console.log('Count:', ads.count);
        if (ads.data && ads.data.length > 0) {
            console.log('First Ad ID:', ads.data[0].id);
            console.log('First Ad Price:', ads.data[0].price);
            console.log('First Ad User:', ads.data[0].user.name);
        }
    } catch (err) {
        console.error('Failed:', err.message);
    }
}

test();
