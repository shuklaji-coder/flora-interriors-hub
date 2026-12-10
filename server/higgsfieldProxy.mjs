/**
 * Server-side Higgsfield AI API proxy middleware.
 * Keeps HF_API_KEY_ID / HF_API_KEY_SECRET strictly on the server, handles
 * presigned media upload for captured 3D viewport frames, and proxies job polling.
 */

const HIGGSFIELD_BASE = 'https://api.higgsfield.ai';
const MAX_BODY_BYTES = 15 * 1024 * 1024; // 15 MB

function resolveAuthHeader(env) {
  const combined = env.HF_CREDENTIALS?.trim();
  if (combined && combined.includes(':')) {
    return `Key ${combined}`;
  }
  const keyId = env.HF_API_KEY_ID?.trim();
  const keySecret = env.HF_API_KEY_SECRET?.trim();
  if (keyId && keySecret) {
    return `Key ${keyId}:${keySecret}`;
  }
  return null;
}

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

async function uploadCapturedImage(dataUrl, authHeader) {
  const match = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(dataUrl);
  if (!match) {
    throw new Error('Captured viewport frame must be a valid PNG/JPEG/WebP data URL');
  }
  const contentType = match[1];
  const binary = Buffer.from(match[2], 'base64');

  const presignRes = await fetch(`${HIGGSFIELD_BASE}/files/generate-upload-url`, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ content_type: contentType }),
  });

  if (!presignRes.ok) {
    const errText = await presignRes.text();
    throw new Error(`Higgsfield upload presign failed (${presignRes.status}): ${errText}`);
  }

  const presign = await presignRes.json();
  const putRes = await fetch(presign.upload_url, {
    method: 'PUT',
    headers: presign.upload_headers || { 'Content-Type': contentType },
    body: binary,
  });

  if (!putRes.ok) {
    throw new Error(`Higgsfield media PUT failed (${putRes.status})`);
  }

  return presign.public_url;
}

export function createHiggsfieldMiddleware(getEnv) {
  return async (req, res, next) => {
    const url = req.url || '';
    if (!url.startsWith('/api/higgsfield')) {
      return next();
    }

    const env = getEnv();
    const authHeader = resolveAuthHeader(env);
    const parsedUrl = new URL(url, 'http://localhost');

    try {
      // 1. Check credential configuration status (never returns secrets)
      if (req.method === 'GET' && parsedUrl.pathname === '/api/higgsfield/status') {
        return sendJson(res, 200, { configured: Boolean(authHeader) });
      }

      if (!authHeader) {
        return sendJson(res, 503, {
          error:
            'Higgsfield API credentials are not configured. Set HF_API_KEY_ID and HF_API_KEY_SECRET (or HF_CREDENTIALS) in .env.local and restart the dev server.',
        });
      }

      // 2. Submit generation job (with optional 3D canvas screenshot upload)
      if (req.method === 'POST' && parsedUrl.pathname === '/api/higgsfield/generate') {
        const body = await readJsonBody(req);
        const {
          mode = 'image',
          modelId = 'higgsfield-ai/soul/v2/standard',
          prompt,
          aspectRatio = '16:9',
          duration,
          capturedImageDataUrl,
        } = body;

        if (!prompt || typeof prompt !== 'string') {
          return sendJson(res, 400, { error: 'Prompt is required' });
        }

        // Strict model path validation to prevent SSRF
        const cleanModelId = String(modelId).replace(/^\/+/, '');
        if (!/^[a-zA-Z0-9._/-]+$/.test(cleanModelId)) {
          return sendJson(res, 400, { error: 'Invalid Higgsfield model ID' });
        }

        const inputPayload = {
          prompt: prompt.trim(),
          aspect_ratio: aspectRatio,
        };

        if (mode === 'video' && duration) {
          inputPayload.duration = Number(duration);
        }

        if (capturedImageDataUrl) {
          const publicUrl = await uploadCapturedImage(capturedImageDataUrl, authHeader);
          if (mode === 'video') {
            inputPayload.start_image = publicUrl;
            inputPayload.image_url = publicUrl;
          } else {
            inputPayload.image_urls = [publicUrl];
            inputPayload.image_url = publicUrl;
          }
        }

        const submitRes = await fetch(`${HIGGSFIELD_BASE}/${cleanModelId}`, {
          method: 'POST',
          headers: {
            Authorization: authHeader,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ input: inputPayload }),
        });

        const rawText = await submitRes.text();
        let data;
        try {
          data = JSON.parse(rawText);
        } catch {
          data = { raw: rawText };
        }

        if (!submitRes.ok) {
          return sendJson(res, submitRes.status, {
            error: data?.detail || data?.error || `Higgsfield API error (${submitRes.status})`,
            details: data,
          });
        }

        return sendJson(res, 200, data);
      }

      // 3. Poll job status
      if (req.method === 'GET' && parsedUrl.pathname.startsWith('/api/higgsfield/jobs/')) {
        const requestId = parsedUrl.pathname.replace('/api/higgsfield/jobs/', '').trim();
        if (!/^[a-zA-Z0-9_-]+$/.test(requestId)) {
          return sendJson(res, 400, { error: 'Invalid request ID' });
        }

        const statusRes = await fetch(`${HIGGSFIELD_BASE}/requests/${requestId}/status`, {
          method: 'GET',
          headers: {
            Authorization: authHeader,
          },
        });

        const data = await statusRes.json();
        return sendJson(res, statusRes.status, data);
      }

      return sendJson(res, 404, { error: 'Unknown Higgsfield proxy route' });
    } catch (err) {
      return sendJson(res, 500, {
        error: err instanceof Error ? err.message : 'Higgsfield proxy failure',
      });
    }
  };
}
