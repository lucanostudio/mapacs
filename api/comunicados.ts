import { getSql, jsonResponse, requireAuth } from './_lib/security';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  const sql = getSql();

  if (req.method === 'GET') {
    const auth = await requireAuth(req, ['admin', 'editor', 'colaborador']);
    if ('errorResponse' in auth) return auth.errorResponse;

    try {
      const rows = await sql`
        SELECT
          a.id,
          a.title,
          a.category,
          a.content_html,
          a.image_urls,
          a.notify_by_email,
          a.created_by,
          a.created_at,
          a.updated_at,
          EXISTS (
            SELECT 1 FROM announcement_reads ar
            WHERE ar.announcement_id = a.id AND ar.usuario_id = ${auth.user.id}::uuid
          ) AS is_read
        FROM announcements a
        ORDER BY a.created_at DESC;
      `;
      return jsonResponse({ announcements: rows });
    } catch (err) {
      console.error('Erro em GET /api/comunicados:', err);
      return jsonResponse({ error: 'Erro ao carregar comunicados.' }, 500);
    }
  }

  if (req.method === 'POST') {
    const body = await req.json();

    if (body?.action === 'mark_read') {
      const auth = await requireAuth(req, ['admin', 'editor', 'colaborador']);
      if ('errorResponse' in auth) return auth.errorResponse;

      if (!body.announcementId) {
        return jsonResponse({ error: 'announcementId obrigatório.' }, 400);
      }

      try {
        await sql`
          INSERT INTO announcement_reads (announcement_id, usuario_id)
          VALUES (${body.announcementId}::uuid, ${auth.user.id}::uuid)
          ON CONFLICT (announcement_id, usuario_id) DO NOTHING;
        `;
        return jsonResponse({ success: true });
      } catch (err) {
        console.error('Erro em mark_read:', err);
        return jsonResponse({ error: 'Erro ao marcar como lido.' }, 500);
      }
    }

    const auth = await requireAuth(req, ['admin', 'editor']);
    if ('errorResponse' in auth) return auth.errorResponse;

    try {
      const { title, category, contentHtml, imageUrls, notifyByEmail } = body;
      if (!String(title || '').trim() || !String(contentHtml || '').trim()) {
        return jsonResponse({ error: 'Título e conteúdo são obrigatórios.' }, 400);
      }

      const inserted = await sql`
        INSERT INTO announcements (title, category, content_html, image_urls, notify_by_email, created_by)
        VALUES (
          ${String(title).trim()},
          ${String(category || 'Geral')},
          ${String(contentHtml)},
          ${JSON.stringify(Array.isArray(imageUrls) ? imageUrls : [])}::jsonb,
          ${Boolean(notifyByEmail)},
          ${auth.user.id}::uuid
        )
        RETURNING id;
      `;

      return jsonResponse({ success: true, id: inserted[0]?.id }, 201);
    } catch (err) {
      console.error('Erro em POST /api/comunicados:', err);
      return jsonResponse({ error: 'Erro ao criar comunicado.' }, 500);
    }
  }

  if (req.method === 'PUT') {
    const auth = await requireAuth(req, ['admin', 'editor']);
    if ('errorResponse' in auth) return auth.errorResponse;

    try {
      const { id, title, category, contentHtml, imageUrls, notifyByEmail } = await req.json();
      if (!id || !String(title || '').trim() || !String(contentHtml || '').trim()) {
        return jsonResponse({ error: 'Dados obrigatórios ausentes.' }, 400);
      }

      await sql`
        UPDATE announcements
        SET title = ${String(title).trim()},
            category = ${String(category || 'Geral')},
            content_html = ${String(contentHtml)},
            image_urls = ${JSON.stringify(Array.isArray(imageUrls) ? imageUrls : [])}::jsonb,
            notify_by_email = ${Boolean(notifyByEmail)},
            updated_at = NOW()
        WHERE id = ${id}::uuid;
      `;

      return jsonResponse({ success: true });
    } catch (err) {
      console.error('Erro em PUT /api/comunicados:', err);
      return jsonResponse({ error: 'Erro ao atualizar comunicado.' }, 500);
    }
  }

  if (req.method === 'DELETE') {
    const auth = await requireAuth(req, ['admin', 'editor']);
    if ('errorResponse' in auth) return auth.errorResponse;

    try {
      const { id } = await req.json();
      if (!id) return jsonResponse({ error: 'id obrigatório.' }, 400);

      await sql`DELETE FROM announcements WHERE id = ${id}::uuid;`;
      return jsonResponse({ success: true });
    } catch (err) {
      console.error('Erro em DELETE /api/comunicados:', err);
      return jsonResponse({ error: 'Erro ao excluir comunicado.' }, 500);
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}
