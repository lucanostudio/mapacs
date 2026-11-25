import { getSql, jsonResponse, requireAuth } from './_lib/security';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  const auth = await requireAuth(req, ['admin', 'editor']);
  if ('errorResponse' in auth) return auth.errorResponse;
  const sql = getSql();

  if (req.method === 'GET') {
    const url = new URL(req.url);
    const arquivoId = url.searchParams.get('arquivoId');
    if (!arquivoId) {
      return jsonResponse({ error: 'arquivoId obrigatório.' }, 400);
    }

    try {
      const usersRows = await sql`
        SELECT id, nome, email, role, ativo, created_at
        FROM usuarios
        WHERE ativo = true
        ORDER BY nome ASC;
      `;

      const permRows = await sql`
        SELECT pa.id, pa.arquivo_id, pa.usuario_id, pa.pode_visualizar, pa.pode_baixar, pa.pode_editar,
               u.nome AS usuario_nome, u.email AS usuario_email
        FROM permissoes_arquivos pa
        JOIN usuarios u ON u.id = pa.usuario_id
        WHERE pa.arquivo_id = ${arquivoId}::uuid;
      `;

      return jsonResponse({ users: usersRows, permissoes: permRows });
    } catch (err) {
      console.error('Erro em GET /api/permissoes:', err);
      return jsonResponse({ error: 'Falha ao carregar permissões do arquivo.' }, 500);
    }
  }

  if (req.method === 'PUT') {
    try {
      const { arquivoId, permissoes } = await req.json();
      if (!arquivoId || !Array.isArray(permissoes)) {
        return jsonResponse({ error: 'Dados inválidos.' }, 400);
      }

      await sql`
        DELETE FROM permissoes_arquivos
        WHERE arquivo_id = ${arquivoId}::uuid;
      `;

      for (const p of permissoes) {
        await sql`
          INSERT INTO permissoes_arquivos (arquivo_id, usuario_id, pode_visualizar, pode_baixar, pode_editar)
          VALUES (
            ${arquivoId}::uuid,
            ${p.usuario_id}::uuid,
            ${Boolean(p.pode_visualizar)},
            ${Boolean(p.pode_baixar)},
            ${Boolean(p.pode_editar)}
          );
        `;
      }

      return jsonResponse({ success: true });
    } catch (err) {
      console.error('Erro em PUT /api/permissoes:', err);
      return jsonResponse({ error: 'Erro ao persistir permissões no banco de dados.' }, 500);
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}
