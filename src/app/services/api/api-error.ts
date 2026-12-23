/**
 * The reason the server gave for refusing a request (`message`, or `messages` joined), or `fallback` when there is
 * none. Accepts an HttpErrorResponse or a 200 answer whose body says the request failed.
 */
export function serverMessage(res: any, fallback: string): string {
  // 5xx texts are technical details, not something for the user.
  if (Number(res?.status) >= 500) return fallback;

  const body = res?.error ?? res;
  const messages = Array.isArray(body?.messages) ? body.messages.filter((m: any) => typeof m === 'string') : [];
  const text = messages.length ? messages.join(' - ') : body?.message || body?.messages;
  return typeof text === 'string' && text.trim() ? text : fallback;
}
