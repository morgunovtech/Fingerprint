/**
 * What a log line may say about a failure. Workers Logs keep what the Worker prints, so a line
 * carries the error's name and an upstream status ("HTTP 429"), never the message: a fetch or
 * JSON error can quote the address or the body it got, and for the page's own check that
 * address holds the visitor's IP. No line prints a target, an IP, a header or a body.
 */
export function failure(e) {
  const message = typeof e?.message === 'string' ? e.message : '';
  if (/^HTTP \d{3}$/.test(message)) return message;
  return typeof e?.name === 'string' && e.name ? e.name : 'Error';
}
