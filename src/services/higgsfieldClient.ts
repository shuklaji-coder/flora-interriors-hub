import { readJsonSafely } from '../utils/httpResponse';

export type HiggsfieldMode = 'image' | 'video';

export interface HiggsfieldGenerateRequest {
  mode: HiggsfieldMode;
  modelId: string;
  prompt: string;
  aspectRatio: '16:9' | '4:3' | '1:1' | '9:16';
  duration?: 5 | 10;
  capturedImageDataUrl?: string;
}

export interface HiggsfieldJobResponse {
  request_id: string;
  status: 'queued' | 'in_progress' | 'completed' | 'failed' | string;
  status_url?: string;
  output?: {
    url?: string;
  };
  images?: Array<{ url?: string }>;
  video?: { url?: string };
  error?: string;
}

export async function checkHiggsfieldStatus(): Promise<{ configured: boolean }> {
  const res = await fetch('/api/higgsfield/status');
  if (!res.ok) return { configured: false };
  return readJsonSafely<{ configured: boolean }>(res, 'AI Studio status unavailable').catch(
    () => ({ configured: false })
  );
}

export async function submitHiggsfieldGeneration(
  payload: HiggsfieldGenerateRequest
): Promise<HiggsfieldJobResponse> {
  const res = await fetch('/api/higgsfield/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await readJsonSafely<HiggsfieldJobResponse>(
    res,
    'Generation request failed'
  );
  if (!res.ok) {
    throw new Error(data.error || `Generation request failed (${res.status})`);
  }
  return data;
}

export async function pollHiggsfieldJob(
  requestId: string
): Promise<HiggsfieldJobResponse> {
  const res = await fetch(`/api/higgsfield/jobs/${encodeURIComponent(requestId)}`);
  const data = await readJsonSafely<HiggsfieldJobResponse>(
    res,
    'Status check failed'
  );
  if (!res.ok) {
    throw new Error(data.error || `Status check failed (${res.status})`);
  }
  return data;
}

export function extractMediaUrl(job: HiggsfieldJobResponse): string | null {
  return (
    job.output?.url ||
    job.video?.url ||
    job.images?.[0]?.url ||
    null
  );
}
