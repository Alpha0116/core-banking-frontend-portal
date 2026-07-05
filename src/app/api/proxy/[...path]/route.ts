import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

function getApiGateway(targetPath: string) {
    if (targetPath.startsWith('comptabilite')) return 'http://localhost:8001/api';
    if (targetPath.startsWith('credits')) return 'http://localhost:8002/api';
    if (targetPath.startsWith('epargne')) return 'http://localhost:8003/api';
    if (targetPath.startsWith('audit')) return 'http://localhost:8004/api';
    return 'http://localhost:8000/api';
}

function getHmacSecret(targetPath: string) {
    if (targetPath.startsWith('comptabilite')) return process.env.GL_HMAC_SECRET || 'comptabilite-secret-dev';
    if (targetPath.startsWith('credits')) return process.env.CREDITS_HMAC_SECRET || 'credits-secret-dev';
    if (targetPath.startsWith('epargne')) return process.env.EPARGNE_HMAC_SECRET || 'epargne-secret-dev';
    return process.env.SERVICE_HMAC_SECRET || 'default-secret-for-dev';
}

function createHeaders(bodyText: string, secret: string) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const requestId = crypto.randomUUID();

    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(bodyText + timestamp);
    const signature = hmac.digest('hex');

    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer fake-jwt-token-for-dev-mode`,
        'X-Request-ID': requestId,
        'X-Timestamp': timestamp,
        'X-Signature-HMAC': signature,
        'Accept': 'application/json'
    };
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const bodyText = await request.text();
    const resolvedParams = await params;
    const targetPath = resolvedParams.path.join('/');
    
    const strippedPath = targetPath.replace(/^(kyc|comptabilite|credits|epargne|audit)(\/|$)/, '');
    const targetUrl = `${getApiGateway(targetPath)}/${strippedPath}`;
    const headers = createHeaders(bodyText, getHmacSecret(targetPath));

    const response = await fetch(targetUrl, {
      method: 'POST',
      headers,
      body: bodyText
    });

    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });

  } catch (error: any) {
    console.error("Proxy POST error:", error);
    return NextResponse.json({ error: 'Erreur interne du proxy BFF' }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const resolvedParams = await params;
    const targetPath = resolvedParams.path.join('/');
    
    const strippedPath = targetPath.replace(/^(kyc|comptabilite|credits|epargne|audit)(\/|$)/, '');
    const targetUrl = `${getApiGateway(targetPath)}/${strippedPath}`;
    const headers = createHeaders('', getHmacSecret(targetPath));

    const response = await fetch(targetUrl, {
      method: 'GET',
      headers
    });

    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });

  } catch (error: any) {
    console.error("Proxy GET error:", error);
    return NextResponse.json({ error: 'Erreur interne du proxy BFF' }, { status: 500 });
  }
}
