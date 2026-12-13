export interface NetlifyFormResult {
  ok: boolean;
  error?: string;
}

export function encodeNetlifyForm(
  formName: string,
  fields: Record<string, string>
): string {
  const params = new URLSearchParams();
  params.set('form-name', formName);
  for (const [key, value] of Object.entries(fields)) {
    params.set(key, value);
  }
  return params.toString();
}

export async function submitNetlifyForm(
  formName: string,
  fields: Record<string, string>,
  fetcher: typeof fetch = fetch
): Promise<NetlifyFormResult> {
  try {
    const response = await fetcher('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: encodeNetlifyForm(formName, fields),
    });

    if (!response.ok) {
      return {
        ok: false,
        error: `Submission failed (${response.status}). Please try again or email chapter leads directly.`,
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Network error while submitting. Check your connection and try again.',
    };
  }
}
