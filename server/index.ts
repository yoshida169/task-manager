import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { taskRoutes } from './routes/tasks'
import { memoRoutes } from './routes/memos'
import { migrateRoutes } from './routes/migrate'

const app = new Hono()
  .route('/api/tasks', taskRoutes)
  .route('/api/memos', memoRoutes)
  .route('/api/migrate', migrateRoutes)

const port = 3002

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`API server listening on http://localhost:${info.port}`)
})
