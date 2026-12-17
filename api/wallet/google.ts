import { createSign } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface GoogleServiceAccount {
  client_email: string;
  private_key: string;
}

interface GoogleWalletRequestBody {
  payload?: {
    id?: string;
    classId?: string;
    [key: string]: unknown;
  };
}

function parseServiceAccount(): GoogleServiceAccount | null {
  const rawJson = process.env.GOOGLE_WALLET_SERVICE_ACCOUNT_JSON;
  if (rawJson && rawJson.trim()) {
    try {
      const trimmed = rawJson.trim();
      const decoded = trimmed.startsWith('{')
        ? trimmed
        : Buffer.from(trimmed, 'base64').toString('utf8');
      const parsed = JSON.parse(decoded) as Partial<GoogleServiceAccount>;
      if (parsed.client_email && parsed.private_key) {
        return {
          client_email: parsed.client_email,
          private_key: parsed.private_key.replace(/\\n/g, '\n'),
        };
      }
    } catch {
      return null;
    }
  }

  const clientEmail = process.env.GOOGLE_WALLET_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_WALLET_PRIVATE_KEY;
  if (clientEmail && privateKey) {
    return {
      client_email: clientEmail.trim(),
      private_key: privateKey.replace(/\\n/g, '\n'),
    };
  }

  return null;
}

function getMissingGoogleEnv(): string[] {
  const missing: string[] = [];
  if (!process.env.GOOGLE_WALLET_ISSUER_ID) missing.push('GOOGLE_WALLET_ISSUER_ID');
  if (!parseServiceAccount()) missing.push('GOOGLE_WALLET_SERVICE_ACCOUNT_JSON');
  return missing;
}

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function readJsonBody(
  req: IncomingMessage & { body?: unknown },
): Promise<GoogleWalletRequestBody> {
  if (req.body && typeof req.body === 'object') {
    return req.body as GoogleWalletRequestBody;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as GoogleWalletRequestBody;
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
  const missing = getMissingGoogleEnv();

  if (req.method === 'GET') {
    sendJson(res, 200, { configured: missing.length === 0, missing });
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'METHOD_NOT_ALLOWED' });
    return;
  }

  const issuerId = process.env.GOOGLE_WALLET_ISSUER_ID?.trim();
  const serviceAccount = parseServiceAccount();

  if (!issuerId || !serviceAccount) {
    sendJson(res, 503, {
      error: 'SIGNER_NOT_CONFIGURED',
      provider: 'google',
      missing,
    });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const genericObject = body.payload;
    if (!genericObject || typeof genericObject !== 'object') {
      sendJson(res, 400, { error: 'INVALID_PAYLOAD' });
      return;
    }

    const suffix = (genericObject.id || `card_${Date.now()}`).replace(/[^a-zA-Z0-9._-]/g, '_');
    const classSuffix = process.env.GOOGLE_WALLET_CLASS_SUFFIX?.trim() || 'monogram_executive_v1';

    const namespacedObject = {
      ...genericObject,
      id: `${issuerId}.${suffix}`,
      classId: `${issuerId}.${classSuffix}`,
    };

    const originHeader = req.headers.origin;
    const claims = {
      iss: serviceAccount.client_email,
      aud: 'google',
      typ: 'savetowallet',
      iat: Math.floor(Date.now() / 1000),
      origins: typeof originHeader === 'string' && originHeader ? [originHeader] : [],
      payload: {
        genericObjects: [namespacedObject],
      },
    };

    const headerPart = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const payloadPart = toBase64Url(JSON.stringify(claims));
    const signingInput = `${headerPart}.${payloadPart}`;

    const signer = createSign('RSA-SHA256');
    signer.update(signingInput);
    signer.end();
    const signature = toBase64Url(signer.sign(serviceAccount.private_key));

    const jwt = `${signingInput}.${signature}`;
    sendJson(res, 200, {
      url: `https://pay.google.com/gp/v/save/${jwt}`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to sign Google Wallet JWT';
    sendJson(res, 500, { error: 'GOOGLE_SIGN_FAILED', message });
  }
}
