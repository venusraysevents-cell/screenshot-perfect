export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const formats = new Map([
  ['image/png', /\.png$/i],
  ['image/jpeg', /\.jpe?g$/i],
  ['image/webp', /\.webp$/i],
]);

export function validateImage(file: Pick<File, 'name' | 'size' | 'type'>): string | null {
  const extension = formats.get(file.type);
  if (!extension?.test(file.name)) return 'Please choose a PNG, JPG, JPEG, or WebP image.';
  if (file.size === 0) return 'This image is empty. Please choose another image.';
  if (file.size > MAX_IMAGE_SIZE) return 'Your image is too large. Please choose an image under 10 MB.';
  return null;
}

export function isWebhookConfigured(): boolean {
  return Boolean(import.meta.env['VITE_N8N_WEBHOOK_URL']?.trim());
}

async function checkedPng(response: Response): Promise<Blob> {
  if (!response.ok) throw new Error(`Image processing failed (HTTP ${response.status}). Please try again.`);
  const blob = await response.blob();
  const bytes = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (!signature.every((value, index) => bytes[index] === value)) {
    throw new Error('The processing service did not return a valid PNG image. Please check the n8n workflow.');
  }
  return new Blob([blob], { type: 'image/png' });
}

export async function removeBackground(file: File, options: { signal?: AbortSignal; webhookUrl?: string; timeoutMs?: number } = {}): Promise<Blob> {
  const validation = validateImage(file);
  if (validation) throw new Error(validation);
  const endpoint = (options.webhookUrl ?? import.meta.env['VITE_N8N_WEBHOOK_URL'])?.trim();
  if (!endpoint) throw new Error('Background removal is not connected yet. Set VITE_N8N_WEBHOOK_URL to your n8n production webhook to enable processing.');
  let webhook: URL;
  try {
    webhook = new URL(endpoint);
    if (!['https:', 'http:'].includes(webhook.protocol) || webhook.username || webhook.password) throw new Error();
  } catch { throw new Error('The n8n webhook address is invalid. Please configure a valid HTTP or HTTPS URL.'); }
  const controller = new AbortController();
  let timedOut = false;
  const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, options.timeoutMs ?? 90_000);
  const abort = () => controller.abort();
  options.signal?.addEventListener('abort', abort, { once: true });
  if (options.signal?.aborted) controller.abort();
  try {
    const body = new FormData();
    body.append('image', file, file.name);
    const response = await fetch(webhook.href, { method: 'POST', body, signal: controller.signal });
    if (!response.ok) throw new Error(`Image processing failed (HTTP ${response.status}). Please try again.`);
    if (response.headers.get('content-type')?.includes('application/json')) {
      let data: unknown;
      try { data = await response.json(); } catch { throw new Error('The processing service returned unreadable JSON. Please check the n8n workflow.'); }
      if (!data || typeof data !== 'object') throw new Error('The processing service did not return an image URL.');
      const record = data as Record<string, unknown>;
      const result = record['resultUrl'] ?? record['result_url'] ?? record['url'] ?? record['imageUrl'];
      if (typeof result !== 'string' || !result.trim()) throw new Error('The processing service did not return an image URL.');
      let resultUrl: URL;
      try {
        resultUrl = new URL(result, webhook);
        if (!['https:', 'http:'].includes(resultUrl.protocol) || resultUrl.username || resultUrl.password) throw new Error();
      } catch { throw new Error('The processing service returned an invalid image URL.'); }
      return await checkedPng(await fetch(resultUrl.href, { signal: controller.signal }));
    }
    return await checkedPng(response);
  } catch (error) {
    if (timedOut) throw new Error('Processing took too long. Please try again with a smaller image.');
    if (controller.signal.aborted) throw new Error('Processing was cancelled.');
    if (error instanceof TypeError) throw new Error('Could not reach the processing service. Check your connection and ensure the n8n webhook allows requests from this website.');
    throw error;
  } finally {
    clearTimeout(timeout);
    options.signal?.removeEventListener('abort', abort);
  }
}

export function downloadPng(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename.replace(/\.[^.]+$/, '')}-clearcut.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
