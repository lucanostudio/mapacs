import { getClientIp, getSql, jsonResponse, requireAuth } from './_lib/security';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  const sql = getSql();
  const ip = getClientIp(req);
  const userAgent = req.headers.get('user-agent') || '';

  if (req.method === 'GET') {
    const auth = await requireAuth(req, ['admin', 'editor']);
    if ('errorResponse' in auth) return auth.errorResponse;

    try {
      const rows = await sql`
        SELECT a.*, c.nome AS categoria_nome, u.nome AS criador_nome
        FROM arquivos a
        LEFT JOIN categorias c ON c.id = a.categoria_id
        LEFT JOIN usuarios u ON u.id = a.criado_por
        WHERE a.is_deleted = true
        ORDER BY a.deleted_at DESC;
      `;
      return jsonResponse({ arquivos: rows });
    } catch (err) {
      console.error('Erro em GET /api/lixeira:', err);
      return jsonResponse({ error: 'Erro ao carregar lixeira.' }, 500);
    }
  }

  if (req.method === 'PATCH') {
    const auth = await requireAuth(req, ['admin', 'editor']);
    if ('errorResponse' in auth) return auth.errorResponse;

    try {
      const { arquivoId } = await req.json();
      if (!arquivoId) return jsonResponse({ error: 'arquivoId obrigatório.' }, 400);

      await sql`
        UPDATE arquivos
        SET is_deleted = false, deleted_at = NULL
        WHERE id = ${arquivoId}::uuid;
      `;

      await sql`
        INSERT INTO logs_auditoria (usuario_id, arquivo_id, acao, ip_address, user_agent)
        VALUES (${auth.user.id}::uuid, ${arquivoId}::uuid, 'restauracao', ${ip}, ${userAgent});
      `;

      return jsonResponse({ success: true });
    } catch (err) {
      console.error('Erro em PATCH /api/lixeira:', err);
      return jsonResponse({ error: 'Erro ao restaurar arquivo.' }, 500);
    }
  }

  if (req.method === 'DELETE') {
    const auth = await requireAuth(req, ['admin']);
    if ('errorResponse' in auth) return auth.errorResponse;

    try {
      const { arquivoId } = await req.json();
      if (!arquivoId) return jsonResponse({ error: 'arquivoId obrigatório.' }, 400);

      await sql`
        DELETE FROM arquivos
        WHERE id = ${arquivoId}::uuid;
      `;

      await sql`
        INSERT INTO logs_auditoria (usuario_id, acao, ip_address, user_agent)
        VALUES (${auth.user.id}::uuid, 'expurgo_definitivo', ${ip}, ${userAgent});
      `;

      return jsonResponse({ success: true });
    } catch (err) {
      console.error('Erro em DELETE /api/lixeira:', err);
      return jsonResponse({ error: 'Erro ao purgar arquivo.' }, 500);
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}
