import { getClientIp, getSql, jsonResponse, requireAuth } from './_lib/security';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  const sql = getSql();
  const ip = getClientIp(req);
  const userAgent = req.headers.get('user-agent') || '';

  if (req.method === 'GET') {
    const auth = await requireAuth(req);
    if ('errorResponse' in auth) return auth.errorResponse;
    const user = auth.user;

    const url = new URL(req.url);
    const arquivoId = url.searchParams.get('arquivoId');
    if (!arquivoId) {
      return jsonResponse({ error: 'arquivoId obrigatório.' }, 400);
    }

    try {
      if (user.role !== 'admin') {
        const access = await sql`
          SELECT a.criado_por, pa.pode_visualizar
          FROM arquivos a
          LEFT JOIN permissoes_arquivos pa ON pa.arquivo_id = a.id AND pa.usuario_id = ${user.id}::uuid
          WHERE a.id = ${arquivoId}::uuid AND a.is_deleted = false
          LIMIT 1;
        `;
        if (!access || access.length === 0) {
          return jsonResponse({ error: 'Arquivo não encontrado.' }, 404);
        }
        const canView = access[0].criado_por === user.id || Boolean(access[0].pode_visualizar);
        if (!canView) {
          return jsonResponse({ error: 'Sem permissão para visualizar este arquivo.' }, 403);
        }
      }

      const rows = await sql`
        SELECT va.*, u.nome AS criador_nome
        FROM versoes_arquivos va
        LEFT JOIN usuarios u ON u.id = va.criado_por
        WHERE va.arquivo_id = ${arquivoId}::uuid
        ORDER BY va.versao DESC;
      `;
      return jsonResponse({ versoes: rows });
    } catch (err) {
      console.error('Erro em GET /api/arquivo-detalhes:', err);
      return jsonResponse({ error: 'Erro ao carregar histórico de versões.' }, 500);
    }
  }

  if (req.method === 'POST') {
    const auth = await requireAuth(req, ['admin', 'editor']);
    if ('errorResponse' in auth) return auth.errorResponse;
    const user = auth.user;

    try {
      const { arquivoId, urlArmazenamento, tamanhoBytes, notasAlteracao } = await req.json();
      if (!arquivoId || !urlArmazenamento) {
        return jsonResponse({ error: 'Dados obrigatórios ausentes.' }, 400);
      }

      const currentRows = await sql`
        SELECT versao_atual FROM arquivos WHERE id = ${arquivoId}::uuid LIMIT 1;
      `;
      if (!currentRows || currentRows.length === 0) {
        return jsonResponse({ error: 'Arquivo não encontrado.' }, 404);
      }

      const novaVersaoNum = Number(currentRows[0].versao_atual || 1) + 1;

      await sql`
        INSERT INTO versoes_arquivos (
          arquivo_id, versao, url_armazenamento, tamanho_bytes, notas_alteracao, criado_por
        ) VALUES (
          ${arquivoId}::uuid,
          ${novaVersaoNum},
          ${String(urlArmazenamento)},
          ${Number(tamanhoBytes) || 0},
          ${notasAlteracao ? String(notasAlteracao).trim() : `Atualização v${novaVersaoNum}.0`},
          ${user.id}::uuid
        );
      `;

      await sql`
        UPDATE arquivos
        SET versao_atual = ${novaVersaoNum},
            tamanho_bytes = ${Number(tamanhoBytes) || 0},
            url_armazenamento = ${String(urlArmazenamento)},
            updated_at = NOW()
        WHERE id = ${arquivoId}::uuid;
      `;

      await sql`
        INSERT INTO logs_auditoria (usuario_id, arquivo_id, acao, ip_address, user_agent)
        VALUES (${user.id}::uuid, ${arquivoId}::uuid, 'upload_versao', ${ip}, ${userAgent});
      `;

      return jsonResponse({ success: true, versao: novaVersaoNum }, 201);
    } catch (err) {
      console.error('Erro em POST /api/arquivo-detalhes:', err);
      return jsonResponse({ error: 'Erro ao enviar nova versão.' }, 500);
    }
  }

  if (req.method === 'PATCH') {
    const auth = await requireAuth(req, ['admin']);
    if ('errorResponse' in auth) return auth.errorResponse;
    const user = auth.user;

    try {
      const { arquivoId, versaoId } = await req.json();
      if (!arquivoId || !versaoId) {
        return jsonResponse({ error: 'arquivoId e versaoId são obrigatórios.' }, 400);
      }

      const versaoRows = await sql`
        SELECT versao, tamanho_bytes, url_armazenamento
        FROM versoes_arquivos
        WHERE id = ${versaoId}::uuid AND arquivo_id = ${arquivoId}::uuid
        LIMIT 1;
      `;
      if (!versaoRows || versaoRows.length === 0) {
        return jsonResponse({ error: 'Versão não encontrada.' }, 404);
      }

      const v = versaoRows[0];
      await sql`
        UPDATE arquivos
        SET versao_atual = ${v.versao},
            tamanho_bytes = ${v.tamanho_bytes},
            url_armazenamento = ${v.url_armazenamento},
            updated_at = NOW()
        WHERE id = ${arquivoId}::uuid;
      `;

      await sql`
        INSERT INTO logs_auditoria (usuario_id, arquivo_id, acao, ip_address, user_agent)
        VALUES (${user.id}::uuid, ${arquivoId}::uuid, 'restauracao_versao', ${ip}, ${userAgent});
      `;

      return jsonResponse({ success: true, versao: v.versao });
    } catch (err) {
      console.error('Erro em PATCH /api/arquivo-detalhes:', err);
      return jsonResponse({ error: 'Erro ao restaurar versão.' }, 500);
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}
