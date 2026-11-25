import { getSql, jsonResponse, requireAuth } from './_lib/security';

export const config = {
  runtime: 'edge',
};

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export default async function handler(req: Request) {
  const sql = getSql();

  if (req.method === 'GET') {
    const auth = await requireAuth(req, ['admin', 'editor', 'colaborador']);
    if ('errorResponse' in auth) return auth.errorResponse;

    try {
      const rows = await sql`
        SELECT id, slug, label, icon_name, target_url, sort_order, updated_at
        FROM collaborator_links
        ORDER BY sort_order ASC;
      `;
      return jsonResponse({ links: rows });
    } catch (err) {
      console.error('Erro em GET /api/colaborador:', err);
      return jsonResponse({ error: 'Erro ao carregar links do colaborador.' }, 500);
    }
  }

  if (req.method === 'PUT') {
    const auth = await requireAuth(req, ['admin', 'editor']);
    if ('errorResponse' in auth) return auth.errorResponse;

    try {
      const { links } = await req.json();
      if (!Array.isArray(links)) {
        return jsonResponse({ error: 'Lista de links inválida.' }, 400);
      }

      for (const item of links) {
        if (!item?.id || !String(item.label || '').trim() || !isValidHttpUrl(String(item.target_url || ''))) {
          return jsonResponse({ error: 'Rótulo ou URL inválida (apenas http:// ou https://).' }, 400);
        }
      }

      for (const item of links) {
        await sql`
          UPDATE collaborator_links
          SET label = ${String(item.label).trim()},
              target_url = ${String(item.target_url).trim()},
              updated_by = ${auth.user.id}::uuid,
              updated_at = NOW()
          WHERE id = ${item.id}::uuid;
        `;
      }

      return jsonResponse({ success: true });
    } catch (err) {
      console.error('Erro em PUT /api/colaborador:', err);
      return jsonResponse({ error: 'Erro ao salvar links.' }, 500);
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}
