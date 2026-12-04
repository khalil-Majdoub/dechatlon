import type { ProductKind } from './productAdapter';

export type VisionProfile = 'beginner' | 'expert';

interface ProductVisionRequest {
  productName: string;
  kind: ProductKind;
  profile: VisionProfile;
}

interface ProductVisionResponse {
  description: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function requestProductVision(
  request: ProductVisionRequest
): Promise<ProductVisionResponse> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) {
    throw new Error('La fonction serveur n’est pas configurée.');
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/functions/v1/product-vision`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`La fonction serveur est indisponible (HTTP ${response.status}).`);
    }

    const payload: unknown = await response.json();
    const description = isRecord(payload) && typeof payload.description === 'string'
      ? payload.description.trim()
      : '';
    if (!description) {
      throw new Error('La fonction serveur n’a pas renvoyé de description.');
    }
    return { description };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('La génération a dépassé le délai autorisé.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}
