export async function onRequestGet(context: any): Promise<Response> {
  const country = String(context.request?.cf?.country || '').toUpperCase();
  return new Response(JSON.stringify({ country }), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'private, no-store, max-age=0',
      'x-content-type-options': 'nosniff',
    },
  });
}
