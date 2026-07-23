import type { DesktopStatus } from '../src/contracts/desktop-api.ts';

const DIST_DIRECTORY = new URL('../dist/', import.meta.url);
const INDEX_DOCUMENT = new URL('index.html', DIST_DIRECTORY);

const contentTypes: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

function assetUrl(pathname: string): URL | null {
  const path = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const url = new URL(path, DIST_DIRECTORY);

  // Prevent requests such as /../.env escaping the packaged frontend directory.
  if (!url.pathname.startsWith(DIST_DIRECTORY.pathname)) return null;
  return url;
}

function contentType(url: URL): string {
  const extension = url.pathname.slice(url.pathname.lastIndexOf('.'));
  return contentTypes[extension] ?? 'application/octet-stream';
}

async function serveFrontend(request: Request): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405 });
  }

  const requestedAsset = assetUrl(new URL(request.url).pathname);
  if (requestedAsset) {
    try {
      const body = await Deno.readFile(requestedAsset);
      return new Response(request.method === 'HEAD' ? null : body, {
        headers: {
          'content-type': contentType(requestedAsset),
          'cache-control': requestedAsset.href === INDEX_DOCUMENT.href ? 'no-cache' : 'public, max-age=31536000, immutable',
        },
      });
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) throw error;
    }
  }

  // Client-side routes must receive the Vite entry document.
  try {
    const body = await Deno.readFile(INDEX_DOCUMENT);
    return new Response(request.method === 'HEAD' ? null : body, {
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' },
    });
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      return new Response('FinFlow UI is not built. Run `pnpm build` before starting the desktop app.', {
        status: 503,
      });
    }
    throw error;
  }
}

const window = new Deno.BrowserWindow({
  title: 'FinFlow',
  width: 1280,
  height: 860,
});

window.bind('getDesktopStatus', async (): Promise<DesktopStatus> => ({
  runtime: 'deno-desktop',
  version: '1.0.0',
  databaseMode: 'not-configured',
}));

Deno.serve(serveFrontend);
