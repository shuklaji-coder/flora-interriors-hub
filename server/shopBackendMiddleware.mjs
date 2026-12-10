/**
 * Server-side Shop Backend API Middleware for FLORA HUB INTERIORS.
 * Handles:
 * - /api/payments/status (Razorpay server configuration status)
 * - /api/payments/create-order (Razorpay live order creation)
 * - /api/payments/verify (Razorpay HMAC-SHA256 signature verification)
 * - /api/enquiries/notify (Optional webhook / Resend email notification to shop owner)
 * - /api/concierge/chat (Gemini / OpenAI AI concierge with catalog grounding)
 */

import crypto from 'node:crypto';

const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MB

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

export function createShopBackendMiddleware(getEnv) {
  return async (req, res, next) => {
    const rawUrl = req.url || '';
    if (
      !rawUrl.startsWith('/api/payments/') &&
      !rawUrl.startsWith('/api/enquiries/') &&
      !rawUrl.startsWith('/api/concierge/')
    ) {
      next();
      return;
    }

    const url = new URL(rawUrl, 'http://localhost');
    const env = getEnv();

    try {
      if (url.pathname === '/api/payments/status' && req.method === 'GET') {
        const rzpKeyId = env.RAZORPAY_KEY_ID?.trim() || env.VITE_RAZORPAY_KEY_ID?.trim();
        const rzpSecret = env.RAZORPAY_KEY_SECRET?.trim();
        sendJson(res, 200, {
          configured: Boolean(rzpKeyId && rzpSecret),
          mode: rzpKeyId && rzpSecret ? 'live' : 'unconfigured',
        });
        return;
      }

      // 1. Create Payment Order (Razorpay live or Payment-Ready Sandbox)
      if (url.pathname === '/api/payments/create-order' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const amountSubunits = Math.max(100, Math.round(Number(body.amountSubunits) || 10000));
        const currency = String(body.currency || 'INR').toUpperCase();
        const receipt = String(body.receipt || `FH-${Date.now()}`);

        const rzpKeyId = env.RAZORPAY_KEY_ID?.trim() || env.VITE_RAZORPAY_KEY_ID?.trim();
        const rzpSecret = env.RAZORPAY_KEY_SECRET?.trim();

        if (!rzpKeyId || !rzpSecret) {
          sendJson(res, 503, {
            error:
              'Online payment is unavailable. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET on the server.',
          });
          return;
        }

        const auth = Buffer.from(`${rzpKeyId}:${rzpSecret}`).toString('base64');
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: amountSubunits,
            currency,
            receipt,
            notes: body.notes || {},
          }),
        });

        const rzpData = await rzpRes.json().catch(() => ({}));
        if (!rzpRes.ok) {
          sendJson(res, rzpRes.status, {
            error: rzpData?.error?.description || 'Failed to create Razorpay order',
          });
          return;
        }

        sendJson(res, 200, {
          mode: 'razorpay',
          keyId: rzpKeyId,
          order: rzpData,
        });
        return;
      }

      // 2. Verify Payment Signature
      if (url.pathname === '/api/payments/verify' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const rzpSecret = env.RAZORPAY_KEY_SECRET?.trim();

        if (!rzpSecret) {
          sendJson(res, 503, {
            verified: false,
            error: 'Razorpay secret is not configured.',
          });
          return;
        }

        const orderId = String(body.razorpay_order_id || '');
        const paymentId = String(body.razorpay_payment_id || '');
        const signature = String(body.razorpay_signature || '');

        if (!orderId || !paymentId || !signature) {
          sendJson(res, 400, { verified: false, error: 'Missing Razorpay signature fields' });
          return;
        }

        const expected = crypto
          .createHmac('sha256', rzpSecret)
          .update(`${orderId}|${paymentId}`)
          .digest('hex');

        const verified = expected === signature;
        sendJson(res, verified ? 200 : 400, {
          verified,
          mode: 'razorpay',
          paymentId,
          orderId,
          error: verified ? undefined : 'Invalid Razorpay signature',
        });
        return;
      }

      // 3. Enquiry Email / Webhook Notification Hook
      if (url.pathname === '/api/enquiries/notify' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const webhookUrl = env.ENQUIRY_WEBHOOK_URL?.trim();
        const resendKey = env.RESEND_API_KEY?.trim();
        const ownerEmail = env.SHOP_OWNER_EMAIL?.trim();

        let delivered = false;
        const channels = [];

        if (webhookUrl) {
          await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          }).catch(() => {});
          delivered = true;
          channels.push('webhook');
        }

        if (resendKey && ownerEmail) {
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: 'FLORA HUB Interiors <onboarding@resend.dev>',
              to: [ownerEmail],
              subject: `New ${body.type === 'swatch-box' ? 'Swatch Box' : 'Project Quote'} Request from ${body.name}`,
              text: [
                `Client: ${body.name} (${body.email})`,
                body.phone ? `Phone: ${body.phone}` : '',
                body.deliveryAddress
                  ? `Delivery Address: ${body.deliveryAddress}${body.city ? `, ${body.city}` : ''}${body.pincode ? ` - ${body.pincode}` : ''}`
                  : '',
                `Role: ${body.clientRole}`,
                `Interest: ${body.interest}`,
                body.swatches?.length ? `Swatches: ${body.swatches.join(', ')}` : '',
                `Notes: ${body.notes || 'None'}`,
              ]
                .filter(Boolean)
                .join('\n'),
            }),
          }).catch(() => {});
          delivered = true;
          channels.push('email');
        }

        sendJson(res, 200, { delivered, channels });
        return;
      }

      // 4. Concierge AI Chat (Gemini or OpenAI if configured, else clean local fallback signal)
      if (url.pathname === '/api/concierge/chat' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const message = String(body.message || '').trim();
        const catalogSummary = String(body.catalogSummary || '').slice(0, 3500);
        const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

        if (!message) {
          sendJson(res, 400, { error: 'Message is required' });
          return;
        }

        const systemInstruction =
          'You are the luxury showroom concierge for FLORA HUB INTERIORS. Answer concisely, help clients find interior finishes, lighting, modular kitchens, dining/living furniture, or swatch boxes, and mention relevant zones/SKUs when helpful. Never invent real prices or phone numbers beyond what is in the catalog summary.\n\nCatalog Summary:\n' +
          catalogSummary;

        const geminiKey = env.GEMINI_API_KEY?.trim();
        if (geminiKey) {
          const gemRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
              geminiKey
            )}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: systemInstruction }] },
                contents: [
                  ...history.map((m) => ({
                    role: m.role === 'assistant' ? 'model' : 'user',
                    parts: [{ text: String(m.text || '') }],
                  })),
                  { role: 'user', parts: [{ text: message }] },
                ],
                generationConfig: {
                  maxOutputTokens: 280,
                  temperature: 0.5,
                },
              }),
            }
          );

          if (gemRes.ok) {
            const gemData = await gemRes.json();
            const replyText =
              gemData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (replyText) {
              sendJson(res, 200, { mode: 'gemini', reply: replyText });
              return;
            }
          }
        }

        const openaiKey = env.OPENAI_API_KEY?.trim();
        if (openaiKey) {
          const oaRes = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${openaiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              max_tokens: 280,
              temperature: 0.5,
              messages: [
                { role: 'system', content: systemInstruction },
                ...history.map((m) => ({
                  role: m.role === 'assistant' ? 'assistant' : 'user',
                  content: String(m.text || ''),
                })),
                { role: 'user', content: message },
              ],
            }),
          });

          if (oaRes.ok) {
            const oaData = await oaRes.json();
            const replyText = oaData?.choices?.[0]?.message?.content?.trim();
            if (replyText) {
              sendJson(res, 200, { mode: 'openai', reply: replyText });
              return;
            }
          }
        }

        sendJson(res, 200, { mode: 'local' });
        return;
      }

      sendJson(res, 404, { error: `Unknown shop backend endpoint: ${url.pathname}` });
    } catch (error) {
      sendJson(res, 500, {
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  };
}
