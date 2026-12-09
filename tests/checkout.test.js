'use strict';

const assert = require('node:assert/strict');
const http = require('node:http');
const test = require('node:test');
const CryptoJS = require('crypto-js');

test('checkout.create authenticates and sends the checkout payload unchanged', async () => {
    const apiKey = process.env.EPAYCO_API_KEY || 'test-public-key';
    const privateKey = process.env.EPAYCO_PRIVATE_KEY || 'test-private-key';
    const requests = [];
    const server = http.createServer(async (req, res) => {
        const chunks = [];
        for await (const chunk of req) {
            chunks.push(chunk);
        }

        requests.push({
            url: req.url,
            headers: req.headers,
            body: Buffer.concat(chunks).toString()
        });

        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Connection', 'close');
        if (req.url === '/login') {
            res.end(JSON.stringify({ bearer_token: 'checkout-test-token' }));
        } else if (req.url === '/payment/session/create') {
            res.end(JSON.stringify({ session: 'created' }));
        } else {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Unexpected endpoint' }));
        }
    });

    server.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));

    const previousApifyUrl = process.env.BASE_URL_APIFY;
    process.env.BASE_URL_APIFY = `http://127.0.0.1:${server.address().port}`;

    try {
        const Epayco = require('../lib');
        const epayco = new Epayco({ apiKey, privateKey, test: true, lang: 'ES' });
        const paymentInfo = {
            amount: 10000,
            tax: 0,
            taxBase: 0,
            currency: 'COP',
            ip: '35.227.11.233',
            response: '',
            confirmation: '',
            method: 'POST',
            invoice: '',
            name: '',
            country: 'CO',
            city: '',
            urlPayment: '',
            description: 'productNames',
            test: true,
            billing: {
                name: '',
                email: '',
                mobilePhone: '',
                typeDoc: '',
                numberDoc: '',
                address: ''
            },
            extras: {
                extra1: '',
                extra2: '',
                extra3: '',
                extra4: '',
                extra5: ''
            },
            extrasEpayco: { extra5: 'P37' },
            checkout_version: '2'
        };

        assert.deepStrictEqual(await epayco.checkout.create(paymentInfo), { session: 'created' });
        assert.equal(requests.length, 2);
        assert.equal(requests[0].url, '/login');
        assert.equal(
            requests[0].headers.authorization,
            `Basic ${CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(`${apiKey}:${privateKey}`))};`
        );
        assert.equal(requests[1].url, '/payment/session/create');
        assert.equal(requests[1].headers.authorization, 'Bearer checkout-test-token');
        assert.deepStrictEqual(JSON.parse(requests[1].body), paymentInfo);
        assert.equal(Object.hasOwn(paymentInfo, 'extras_epayco'), false);
    } finally {
        await new Promise((resolve, reject) => {
            server.close(error => error ? reject(error) : resolve());
            if (typeof server.closeAllConnections === 'function') {
                server.closeAllConnections();
            }
        });
        if (previousApifyUrl === undefined) {
            delete process.env.BASE_URL_APIFY;
        } else {
            process.env.BASE_URL_APIFY = previousApifyUrl;
        }
    }
});
