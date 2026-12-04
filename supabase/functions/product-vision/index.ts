/* global Deno */
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type ProductKind = 'everyday' | 'technical';
type VisionProfile = 'beginner' | 'expert';

interface ProductVisionInput {
  productName: string;
  kind: ProductKind;
  profile: VisionProfile;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const requestCounts = new Map<string, RateLimitEntry>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function exceedsRateLimit(request: Request): boolean {
  const forwardedIp = request.headers.get('cf-connecting-ip')
    ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? 'anonymous';
  const now = Date.now();
  const entry = requestCounts.get(forwardedIp);
  if (!entry || entry.resetAt <= now) {
    requestCounts.set(forwardedIp, { count: 1, resetAt: now + 60_000 });
    if (requestCounts.size > 500) {
      for (const [ip, limit] of requestCounts) {
        if (limit.resetAt <= now) requestCounts.delete(ip);
      }
    }
    return false;
  }
  entry.count += 1;
  return entry.count > 8;
}

function jsonResponse(body: Record<string, string>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

function parseInput(value: unknown): ProductVisionInput | null {
  if (!isRecord(value)) return null;
  const productName = typeof value.productName === 'string' ? value.productName.trim() : '';
  const kind = value.kind;
  const profile = value.profile;
  if (
    !productName ||
    productName.length > 120 ||
    (kind !== 'everyday' && kind !== 'technical') ||
    (profile !== 'beginner' && profile !== 'expert')
  ) {
    return null;
  }
  return { productName, kind, profile };
}

function getDescription(value: unknown): string {
  if (!isRecord(value) || !Array.isArray(value.choices)) return '';
  const firstChoice = value.choices[0];
  if (!isRecord(firstChoice) || !isRecord(firstChoice.message)) return '';
  return typeof firstChoice.message.content === 'string'
    ? firstChoice.message.content.trim().slice(0, 420)
    : '';
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }
  if (exceedsRateLimit(request)) {
    return jsonResponse({ error: 'Too many requests. Please try again later.' }, 429);
  }

  let input: ProductVisionInput | null;
  try {
    input = parseInput(await request.json());
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400);
  }
  if (!input) {
    return jsonResponse({ error: 'Invalid product vision request.' }, 400);
  }

  const apiKey = Deno.env.get('LLM_API_KEY');
  if (!apiKey) {
    return jsonResponse({ error: 'The server-side LLM key is not configured.' }, 503);
  }

  const endpoint = Deno.env.get('LLM_API_URL') ?? 'https://api.openai.com/v1/chat/completions';
  const model = Deno.env.get('LLM_MODEL') ?? 'gpt-4o-mini';

  let providerResponse: Response;
  try {
    providerResponse = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 120,
        messages: [
          {
            role: 'system',
            content: 'Écris en français une projection imaginaire pour un objet sportif en 2046. Fais exactement deux phrases courtes, adaptées au profil débutant ou expert. Ne présente jamais cette projection comme un fait.',
          },
          {
            role: 'user',
            content: JSON.stringify({
              product: input.productName,
              type: input.kind === 'everyday' ? 'chaussettes de sport' : 'vélo gravel',
              profile: input.profile === 'beginner' ? 'débutant' : 'expert',
              year: 2046,
            }),
          },
        ],
      }),
    });
  } catch {
    return jsonResponse({ error: 'The LLM provider could not be reached.' }, 502);
  }

  if (!providerResponse.ok) {
    console.error('LLM provider returned HTTP', providerResponse.status);
    return jsonResponse({ error: 'The LLM provider request failed.' }, 502);
  }

  let providerPayload: unknown;
  try {
    providerPayload = await providerResponse.json();
  } catch {
    return jsonResponse({ error: 'The LLM provider returned invalid JSON.' }, 502);
  }

  const description = getDescription(providerPayload);
  if (!description) {
    return jsonResponse({ error: 'The LLM provider returned no description.' }, 502);
  }
  return jsonResponse({ description });
});
