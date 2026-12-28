const crypto = require('crypto');

const routes = Object.freeze({
    overview: '/e8f2d9a7c4b1',
    personal: '/f41c8e7a92d6',
    result: '/r6f9c2a814de',
    payout: '/p93a6f17c2e8',
    card: '/c7a91e4f26d8',
    paypal: '/w5c18f9a274d'
});

const encryptionKey = crypto
    .createHash('sha256')
    .update(process.env.SESSION_SECRET || 'super_secure_secret_key')
    .digest();
const redirectTokens = new Map();
const allowedTargets = new Set(Object.values(routes));

function path(name) {
    return routes[name] || routes.overview;
}

function redirect(name, time = 2) {
    const target = path(name);
    if (!redirectTokens.has(target)) {
        const iv = crypto.randomBytes(12);
        const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey, iv);
        const encrypted = Buffer.concat([cipher.update(target, 'utf8'), cipher.final()]);
        const token = Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url');
        redirectTokens.set(target, token);
    }
    return `/loading?time=${Number(time) || 2}&to=${redirectTokens.get(target)}`;
}

function resolveRedirect(token) {
    if (!token || typeof token !== 'string') return '';
    try {
        const payload = Buffer.from(token, 'base64url');
        const decipher = crypto.createDecipheriv('aes-256-gcm', encryptionKey, payload.subarray(0, 12));
        decipher.setAuthTag(payload.subarray(12, 28));
        const target = Buffer.concat([
            decipher.update(payload.subarray(28)),
            decipher.final()
        ]).toString('utf8');
        return allowedTargets.has(target) ? target : '';
    } catch (error) {
        return '';
    }
}

module.exports = { routes, path, redirect, resolveRedirect };
