// Provides middleware for serving Swagger UI.
import type { Middleware } from '@oak/oak';

export class SwaggerUiMiddleware {
    static Add(): Middleware {
        return async (ctx, next) => {
            const path = ctx.request.url.pathname;

            if (path === '/swagger') {
                const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Swagger UI</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@4/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger"></div>
    <script src="https://unpkg.com/swagger-ui-dist@4/swagger-ui-bundle.js"></script>
    <script>
      window.onload = function() {
        const ui = SwaggerUIBundle({
          url: '/openapi.yaml',
          dom_id: '#swagger',
          presets: [SwaggerUIBundle.presets.apis],
          layout: 'BaseLayout'
        });
      };
    </script>
  </body>
</html>`;

                ctx.response.status = 200;
                ctx.response.headers.set('Content-Type', 'text/html; charset=utf-8');
                ctx.response.body = html;
                return;
            }

            if (path === '/openapi.yaml' || path === '/openapi.json') {
                try {
                  const data = await Deno.readTextFile('config/openapi.yaml');
                    ctx.response.status = 200;
                    ctx.response.headers.set('Content-Type', 'application/x-yaml; charset=utf-8');
                    ctx.response.body = data;
                    return;
                } catch (_err) {
                    ctx.response.status = 500;
                    ctx.response.body = { error: 'OpenAPI document not found' };
                    return;
                }
            }

            await next();
        };
    }
}

export default SwaggerUiMiddleware;
