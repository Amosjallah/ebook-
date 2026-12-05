export async function parseJsonResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') || '';
  const text = await response.text();

  if (!contentType.includes('application/json')) {
    if (text.trimStart().startsWith('<')) {
      const titleMatch = text.match(/<title[^>]*>([^<]+)<\/title>/i);
      const pageTitle = titleMatch ? titleMatch[1].trim() : '';

      if (response.status === 413) {
        throw new Error('Uploaded file is too large (max 30 MB). Please choose a smaller file.');
      }
      if (response.status === 502 || response.status === 503 || response.status === 504) {
        throw new Error('Backend server is starting up. Please wait 2 seconds and try again.');
      }
      if (response.status === 401 || response.status === 403) {
        throw new Error('Preview session expired. Please reload the page and try again.');
      }

      throw new Error(
        `Unexpected HTML response (HTTP ${response.status}${pageTitle ? ` · ${pageTitle}` : ''}). Make sure you are using the active Development URL and reload the page.`
      );
    }
    throw new Error(text || `Unexpected server response (HTTP ${response.status})`);
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error('Could not parse server JSON response.');
  }
}
