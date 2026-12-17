import type { IncomingMessage, ServerResponse } from 'node:http';
import { PKPass } from 'passkit-generator';

interface WalletRequestBody {
  card?: {
    id?: string;
    fullName?: string;
  };
  payload?: Record<string, unknown>;
}

// Minimal valid 29x29 solid dark slate PNG icon used as Apple Wallet required icon.png / icon@2x.png fallback
const FALLBACK_ICON_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAB0AAAAdCAYAAABWk2cPAAAAOklEQVR42u3OMQEAAAgDINc/9K3hBxk46CQlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSVfLg9/G3tB16t7JgAAAABJRU5ErkJggg==',
  'base64',
);

function decodeEnvPem(value: string | undefined): Buffer | null {
  if (!value || !value.trim()) return null;
  const trimmed = value.trim();
  if (trimmed.includes('BEGIN ')) {
    return Buffer.from(trimmed.replace(/\\n/g, '\n'), 'utf8');
  }
  return Buffer.from(trimmed, 'base64');
}

function getMissingAppleEnv(): string[] {
  const missing: string[] = [];
  if (!process.env.APPLE_WWDR_PEM_BASE64) missing.push('APPLE_WWDR_PEM_BASE64');
  if (!process.env.APPLE_SIGNER_CERT_PEM_BASE64) missing.push('APPLE_SIGNER_CERT_PEM_BASE64');
  if (!process.env.APPLE_SIGNER_KEY_PEM_BASE64) missing.push('APPLE_SIGNER_KEY_PEM_BASE64');
  return missing;
}

async function readJsonBody(req: IncomingMessage & { body?: unknown }): Promise<WalletRequestBody> {
  if (req.body && typeof req.body === 'object') {
    return req.body as WalletRequestBody;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as WalletRequestBody;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse,
): Promise<void> {
  const missing = getMissingAppleEnv();

  if (req.method === 'GET') {
    sendJson(res, 200, { configured: missing.length === 0, missing });
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'METHOD_NOT_ALLOWED' });
    return;
  }

  if (missing.length > 0) {
    sendJson(res, 503, {
      error: 'SIGNER_NOT_CONFIGURED',
      provider: 'apple',
      missing,
    });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const payload = body.payload;
    if (!payload || typeof payload !== 'object') {
      sendJson(res, 400, { error: 'INVALID_PAYLOAD' });
      return;
    }

    const wwdr = decodeEnvPem(process.env.APPLE_WWDR_PEM_BASE64);
    const signerCert = decodeEnvPem(process.env.APPLE_SIGNER_CERT_PEM_BASE64);
    const signerKey = decodeEnvPem(process.env.APPLE_SIGNER_KEY_PEM_BASE64);

    if (!wwdr || !signerCert || !signerKey) {
      sendJson(res, 503, { error: 'SIGNER_NOT_CONFIGURED', provider: 'apple', missing });
      return;
    }

    const finalPassJson: Record<string, unknown> = {
      ...payload,
      ...(process.env.APPLE_PASS_TYPE_IDENTIFIER
        ? { passTypeIdentifier: process.env.APPLE_PASS_TYPE_IDENTIFIER.trim() }
        : {}),
      ...(process.env.APPLE_TEAM_IDENTIFIER
        ? { teamIdentifier: process.env.APPLE_TEAM_IDENTIFIER.trim() }
        : {}),
    };

    const pass = new PKPass(
      {
        'pass.json': Buffer.from(JSON.stringify(finalPassJson), 'utf8'),
        'icon.png': FALLBACK_ICON_PNG,
        'icon@2x.png': FALLBACK_ICON_PNG,
      },
      {
        wwdr,
        signerCert,
        signerKey,
        ...(process.env.APPLE_SIGNER_KEY_PASSPHRASE
          ? { signerKeyPassphrase: process.env.APPLE_SIGNER_KEY_PASSPHRASE }
          : {}),
      },
    );

    const buffer = pass.getAsBuffer();
    const safeName = (body.card?.fullName || 'monogram-card')
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .toLowerCase();

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/vnd.apple.pkpass');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}.pkpass"`);
    res.end(buffer);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to generate .pkpass';
    sendJson(res, 500, { error: 'APPLE_SIGN_FAILED', message });
  }
}
