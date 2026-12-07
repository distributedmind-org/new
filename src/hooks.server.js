/* www.distributedmind.org → distributedmind.org (one address for every page). */
export async function handle({ event, resolve }) {
  const url = event.url;
  if (url.hostname === 'www.distributedmind.org') {
    return new Response(null, { status: 301, headers: { location: 'https://distributedmind.org' + url.pathname + url.search } });
  }
  return resolve(event);
}
