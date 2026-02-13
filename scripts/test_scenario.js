const http = require('http');

// Helper function to make HTTP requests
function request(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, body: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, body });
                }
            });
        });

        req.on('error', (e) => reject(e));
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

// ANSI colors for console output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
};

async function runTests() {
    console.log(`${colors.cyan}--- Starting API Tests ---${colors.reset}\n`);

    try {
        // 1. Health Check
        console.log(`${colors.yellow}1. Health Check...${colors.reset}`);
        const health = await request('GET', '/');
        if (health.status === 200) console.log(`${colors.green}✅ OK${colors.reset}`, health.body);
        else console.error(`${colors.red}❌ Failed${colors.reset}`, health);

        // 2. Create Ad
        console.log(`\n${colors.yellow}2. Create Buy Ad (User 1 - Alice)...${colors.reset}`);
        const adRes = await request('POST', '/api/ads', {
            userId: 1,
            currencyId: 1, // BTC
            type: 'buy',
            price: 950000,
            amount: 0.5
        });
        if (adRes.status === 201) console.log(`${colors.green}✅ Ad Created${colors.reset} ID: ${adRes.body.data.id}`);
        else console.error(`${colors.red}❌ Failed${colors.reset}`, adRes.body);

        // 3. Get All Ads
        console.log(`\n${colors.yellow}3. Fetch All Ads...${colors.reset}`);
        const adsRes = await request('GET', '/api/ads');
        console.log(`${colors.green}✅ Found ${adsRes.body.count} ads${colors.reset}`);

        // 4. Successful Transfer
        console.log(`\n${colors.yellow}4. Internal Transfer (Alice sends 0.05 BTC to Bob)...${colors.reset}`);
        const transferRes = await request('POST', '/api/transfers/internal', {
            senderId: 1,
            receiverId: 2,
            currencyId: 1, // BTC
            amount: 0.05
        });

        if (transferRes.status === 201) {
            console.log(`${colors.green}✅ Transfer Success:${colors.reset}`, transferRes.body.message);
            console.log(`   Sender New Balance: ${transferRes.body.data.senderNewBalance}`);
            console.log(`   Receiver New Balance: ${transferRes.body.data.receiverNewBalance}`);
        } else {
            console.error(`${colors.red}❌ Failed${colors.reset}`, transferRes.body);
        }

        // 5. Failed Transfer (Insufficient Funds)
        console.log(`\n${colors.yellow}5. Invalid Transfer (Alice tries to send 1000 BTC)...${colors.reset}`);
        const failRes = await request('POST', '/api/transfers/internal', {
            senderId: 1,
            receiverId: 2,
            currencyId: 1,
            amount: 1000
        });

        if (failRes.status === 400) {
            console.log(`${colors.green}✅ Correctly blocked:${colors.reset}`, failRes.body.message);
        } else {
            console.error(`${colors.red}❌ Should have failed but got status ${failRes.status}${colors.reset}`, failRes.body);
        }

        console.log(`\n${colors.cyan}--- Tests Completed ---${colors.reset}`);

    } catch (error) {
        console.error(`${colors.red}Test Script Error (Is the server running?):${colors.reset}`, error.message);
    }
}

runTests();
