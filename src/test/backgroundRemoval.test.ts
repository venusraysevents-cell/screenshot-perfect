import { Blob as NodeBlob } from 'node:buffer';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { downloadPng, removeBackground, validateImage } from '@/services/backgroundRemoval';
const png = new Uint8Array([137,80,78,71,13,10,26,10,0]);
const image = () => new File(['x'], 'photo.jpg', { type: 'image/jpeg' });
beforeEach(() => vi.stubGlobal('Blob', NodeBlob));
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers(); });
describe('background removal', () => {
  it('accepts supported images up to 10 MB', () => expect(validateImage({ name: 'a.webp', type: 'image/webp', size: 10 * 1024 * 1024 })).toBeNull());
  it('rejects images over 10 MB', () => expect(validateImage({ name: 'a.png', type: 'image/png', size: 10 * 1024 * 1024 + 1 })).toMatch(/under 10 MB/));
  it('rejects unsupported formats', () => expect(validateImage({ name: 'a.gif', type: 'image/gif', size: 1 })).toMatch(/PNG/));
  it('does not process without a webhook', async () => { const fetch = vi.fn(); vi.stubGlobal('fetch', fetch); await expect(removeBackground(image(), { webhookUrl: '' })).rejects.toThrow(/not connected/); expect(fetch).not.toHaveBeenCalled(); });
  it('sends multipart data and accepts binary PNG', async () => { const fetch = vi.fn().mockResolvedValue(new Response(png, { headers: { 'content-type': 'image/png' } })); vi.stubGlobal('fetch', fetch); const result = await removeBackground(image(), { webhookUrl: 'https://n8n.test/webhook/x' }); expect(result.type).toBe('image/png'); expect(fetch.mock.calls[0]?.[1]?.body).toBeInstanceOf(FormData); });
  it('downloads JSON result URLs', async () => { const fetch = vi.fn().mockResolvedValueOnce(Response.json({ resultUrl: '/result.png' })).mockResolvedValueOnce(new Response(png)); vi.stubGlobal('fetch', fetch); await removeBackground(image(), { webhookUrl: 'https://n8n.test/webhook/x' }); expect(fetch.mock.calls[1]?.[0]).toBe('https://n8n.test/result.png'); });
  it('rejects non-PNG responses', async () => { vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>'))); await expect(removeBackground(image(), { webhookUrl: 'https://n8n.test/webhook/x' })).rejects.toThrow(/valid PNG/); });
  it('surfaces HTTP failures', async () => { vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('error', { status: 503 }))); await expect(removeBackground(image(), { webhookUrl: 'https://n8n.test/webhook/x' })).rejects.toThrow(/503/); });
  it('rejects JSON without a result URL', async () => { vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ success: true }))); await expect(removeBackground(image(), { webhookUrl: 'https://n8n.test/webhook/x' })).rejects.toThrow(/image URL/); });
  it('reports network failures', async () => { vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))); await expect(removeBackground(image(), { webhookUrl: 'https://n8n.test/webhook/x' })).rejects.toThrow(/Could not reach/); });
  it('reports a processing timeout', async () => { vi.useFakeTimers(); vi.stubGlobal('fetch', vi.fn((_url, init) => new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))))); const check = expect(removeBackground(image(), { webhookUrl: 'https://n8n.test/webhook/x', timeoutMs: 100 })).rejects.toThrow(/took too long/); await vi.advanceTimersByTimeAsync(101); await check; });
  it('downloads the PNG blob with a descriptive filename', () => { vi.useFakeTimers(); const create = vi.fn().mockReturnValue('blob:result'); const revoke = vi.fn(); vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke })); let name = ''; const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) { name = this.download; }); const blob = new Blob([png], { type: 'image/png' }); downloadPng(blob, 'portrait.jpg'); expect(create).toHaveBeenCalledWith(blob); expect(click).toHaveBeenCalledOnce(); expect(name).toBe('portrait-clearcut.png'); expect(revoke).not.toHaveBeenCalled(); vi.advanceTimersByTime(30_000); expect(revoke).toHaveBeenCalledWith('blob:result'); });

});
