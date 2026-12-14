// Vercel entry point: the local Liquid preview (tools/preview) running as a serverless function, so the MISOFA
// theme can be browsed as a demo. This is NOT the production site — production runs on Shopify. Pages are served
// with X-Robots-Tag: noindex. Checkout is not available here.
module.exports = require('../tools/preview/server.js');
