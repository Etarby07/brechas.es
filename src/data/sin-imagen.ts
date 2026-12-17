// El proyecto no usa astro:assets en runtime: evita empaquetar el endpoint /_image y sus ~43 KB en el Worker.
export const GET = () => new Response(null, { status: 404 })
