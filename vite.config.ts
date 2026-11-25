import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function localApiPlugin(): Plugin {
  return {
    name: 'local-api-middleware',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '')
      for (const [key, value] of Object.entries(env)) {
        if (process.env[key] === undefined) {
          process.env[key] = value
        }
      }

      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          return next()
        }

        const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
        const routeName = urlObj.pathname.replace(/^\/api\//, '').replace(/\/+$/, '')
        if (!routeName || routeName.startsWith('_') || routeName.includes('..')) {
          res.statusCode = 404
          res.end(JSON.stringify({ error: 'Not found' }))
          return
        }

        const filePath = path.resolve(__dirname, 'api', `${routeName}.ts`)
        if (!fs.existsSync(filePath)) {
          res.statusCode = 404
          res.end(JSON.stringify({ error: 'Endpoint não encontrado' }))
          return
        }

        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
          }
          const rawBody = Buffer.concat(chunks)

          const mod = await server.ssrLoadModule(filePath)
          const handler = mod.default

          if (mod.config?.runtime === 'edge') {
            const headers = new Headers()
            for (const [k, v] of Object.entries(req.headers)) {
              if (Array.isArray(v)) headers.set(k, v.join(', '))
              else if (v !== undefined) headers.set(k, v)
            }
            const webReq = new Request(urlObj.toString(), {
              method: req.method,
              headers,
              body: req.method === 'GET' || req.method === 'HEAD' ? undefined : rawBody,
            })
            const webRes: Response = await handler(webReq)
            res.statusCode = webRes.status
            webRes.headers.forEach((val, key) => {
              res.setHeader(key, val)
            })
            const buf = Buffer.from(await webRes.arrayBuffer())
            res.end(buf)
          } else {
            let parsedBody: any = undefined
            if (rawBody.length > 0) {
              try {
                parsedBody = JSON.parse(rawBody.toString('utf8'))
              } catch {
                parsedBody = rawBody.toString('utf8')
              }
            }
            const vercelReq = {
              method: req.method,
              headers: req.headers,
              body: parsedBody,
            }
            const vercelRes = {
              status(code: number) {
                res.statusCode = code
                return vercelRes
              },
              setHeader(k: string, v: string) {
                res.setHeader(k, v)
              },
              json(data: any) {
                if (!res.getHeader('Content-Type')) {
                  res.setHeader('Content-Type', 'application/json')
                }
                res.end(JSON.stringify(data))
              },
            }
            await handler(vercelReq, vercelRes)
          }
        } catch (err: any) {
          console.error('[local-api-middleware] Erro:', err)
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: err?.message || 'Erro interno no servidor local' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
