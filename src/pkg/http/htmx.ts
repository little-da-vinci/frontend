export function isHtmxRequest(request: Request): boolean {
  return request.headers.get('HX-Request') === 'true';
}
