/**
 * Cloudflare Worker for the hosted site: the same job as vercel.json.
 * Static files come from apps/web/dist (headers from apps/web/public/_headers);
 * this script only forwards /api/qore/rest and /api/qore/rpc to the two public
 * QoreChain testnet endpoints, which send no CORS headers. Nothing else is proxied.
 */
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

const UPSTREAMS: Array<[prefix: string, origin: string]> = [
  ["/api/qore/rest", "https://api-testnet.qore.host"],
  ["/api/qore/rpc", "https://rpc-testnet.qore.host"],
];

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    for (const [prefix, origin] of UPSTREAMS) {
      if (url.pathname === prefix || url.pathname.startsWith(`${prefix}/`)) {
        const rest = url.pathname.slice(prefix.length) || "/";
        // Set the path on a fixed origin: a suffix such as "//other.host/" must not become the host.
        const target = new URL(origin);
        target.pathname = rest;
        target.search = url.search;
        const headers = new Headers(request.headers);
        headers.delete("cookie");
        const upstream = await fetch(target, {
          method: request.method,
          headers,
          body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
          redirect: "follow",
        });
        return new Response(upstream.body, upstream);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
