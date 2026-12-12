/**
 * Parse a fetch Response as JSON without throwing opaque SyntaxError messages
 * when an upstream proxy or serverless host returns plain-text or HTML errors.
 */
export async function readJsonSafely<T>(
  response: Response,
  fallbackError: string
): Promise<T> {
  const rawText = await response.text();
  if (!rawText) {
    if (!response.ok) {
      throw new Error(`${fallbackError} (HTTP ${response.status})`);
    }
    return {} as T;
  }

  try {
    return JSON.parse(rawText) as T;
  } catch {
    const preview = rawText.trim().replace(/\s+/g, ' ').slice(0, 120);
    throw new Error(
      response.ok
        ? 'Unexpected response format from server.'
        : `${fallbackError} (HTTP ${response.status}${preview ? `: ${preview}` : ''})`
    );
  }
}
