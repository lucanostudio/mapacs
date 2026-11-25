import { getClientIp, getSql, jsonResponse, requireAuth } from './_lib/security';

export const config = {
  runtime: 'edge',
};

const ALLOWED_EXTENSIONS = new Set([
  'pdf', 'doc', 'docx', 'txt', 'png', 'jpg', 'jpeg', 'webp', 'mp4', 'mov',
]);

export default async function handler(req: Request) {
  const sql = getSql();
  const ip = getClientIp(req);
  const userAgent = req.headers.get('user-agent') || '';

  if (req.method === 'GET') {
    const auth = await requireAuth(req);
    if ('errorResponse' in auth) return auth.errorResponse;
    const user = auth.user;

    try {
      const catRows = await sql`
        SELECT id, nome, descricao FROM categorias ORDER BY nome ASC;
      `;

      let filesRows: any[];
      if (user.role === 'admin') {
        filesRows = await sql`
          SELECT a.*, c.nome AS categoria_nome, u.nome AS criador_nome,
                 true AS pode_visualizar, true AS pode_baixar, true AS pode_editar
          FROM arquivos a
          LEFT JOIN categorias c ON c.id = a.categoria_id
          LEFT JOIN usuarios u ON u.id = a.criado_por
          WHERE a.is_deleted = false
          ORDER BY a.created_at DESC;
        `;
      } else {
        filesRows = await sql`
          SELECT a.*, c.nome AS categoria_nome, u.nome AS criador_nome,
                 COALESCE(pa.pode_visualizar, (a.criado_por = ${user.id}::uuid)) AS pode_visualizar,
                 COALESCE(pa.pode_baixar, (a.criado_por = ${user.id}::uuid)) AS pode_baixar,
                 COALESCE(pa.pode_editar, (a.criado_por = ${user.id}::uuid)) AS pode_editar
          FROM arquivos a
          LEFT JOIN categorias c ON c.id = a.categoria_id
          LEFT JOIN usuarios u ON u.id = a.criado_por
          LEFT JOIN permissoes_arquivos pa ON pa.arquivo_id = a.id AND pa.usuario_id = ${user.id}::uuid
          WHERE a.is_deleted = false
            AND (
              a.criado_por = ${user.id}::uuid
              OR (pa.pode_visualizar = true)
            )
          ORDER BY a.created_at DESC;
        `;
      }

      return jsonResponse({ categorias: catRows, arquivos: filesRows });
    } catch (err) {
      console.error('Erro em GET /api/acervo:', err);
      return jsonResponse({ error: 'Erro ao carregar acervo.' }, 500);
    }
  }

  if (req.method === 'POST') {
    const auth = await requireAuth(req);
    if ('errorResponse' in auth) return auth.errorResponse;
    const user = auth.user;

    try {
      const body = await req.json();
      const action = body?.action;

      if (action === 'audit') {
        const { arquivoId, acao } = body;
        if (!arquivoId || !['download', 'visualizacao'].includes(acao)) {
          return jsonResponse({ error: 'Parâmetros de auditoria inválidos.' }, 400);
        }

        if (user.role !== 'admin') {
          const permRows = await sql`
            SELECT a.criado_por, pa.pode_visualizar, pa.pode_baixar
            FROM arquivos a
            LEFT JOIN permissoes_arquivos pa ON pa.arquivo_id = a.id AND pa.usuario_id = ${user.id}::uuid
            WHERE a.id = ${arquivoId}::uuid AND a.is_deleted = false
            LIMIT 1;
          `;
          if (!permRows || permRows.length === 0) {
            return jsonResponse({ error: 'Arquivo não encontrado.' }, 404);
          }
          const isOwner = permRows[0].criado_por === user.id;
          const canView = isOwner || Boolean(permRows[0].pode_visualizar);
          const canDownload = isOwner || Boolean(permRows[0].pode_baixar);
          if ((acao === 'visualizacao' && !canView) || (acao === 'download' && !canDownload)) {
            return jsonResponse({ error: 'Sem permissão para esta ação.' }, 403);
          }
        }

        await sql`
          INSERT INTO logs_auditoria (usuario_id, arquivo_id, acao, ip_address, user_agent)
          VALUES (${user.id}::uuid, ${arquivoId}::uuid, ${acao}, ${ip}, ${userAgent});
        `;
        return jsonResponse({ success: true });
      }

      if (user.role !== 'admin' && user.role !== 'editor') {
        return jsonResponse({ error: 'Apenas administradores e editores podem criar registros.' }, 403);
      }

      if (action === 'create_category') {
        const nome = String(body?.nome || '').trim();
        if (!nome) return jsonResponse({ error: 'Nome da categoria obrigatório.' }, 400);

        const rows = await sql`
          INSERT INTO categorias (nome, descricao)
          VALUES (${nome}, 'Criada via modal de upload')
          RETURNING id, nome, descricao;
        `;
        return jsonResponse({ categoria: rows[0] }, 201);
      }

      if (action === 'upload') {
        const {
          titulo,
          descricao,
          nomeOriginal,
          tipoMime,
          extensao,
          tamanhoBytes,
          urlArmazenamento,
          capaUrl,
          categoriaId,
          anoPublicacao,
          autor,
          departamento,
          statusDoc,
          tags,
          isConfidencial,
          acessoGeral,
          permissoes,
        } = body;

        const extLower = String(extensao || '').toLowerCase();
        if (!ALLOWED_EXTENSIONS.has(extLower)) {
          return jsonResponse(
            { error: `Extensão ".${extLower}" não permitida por política de segurança.` },
            400
          );
        }

        if (!titulo || !nomeOriginal || !urlArmazenamento) {
          return jsonResponse({ error: 'Dados obrigatórios do arquivo ausentes.' }, 400);
        }

        const insertedRows = await sql`
          INSERT INTO arquivos (
            titulo, descricao, nome_original, tipo_mime, extensao, tamanho_bytes,
            url_armazenamento, capa_url, categoria_id, ano_publicacao, autor, departamento,
            status, tags, versao_atual, is_confidencial, criado_por
          ) VALUES (
            ${String(titulo).trim()},
            ${descricao ? String(descricao).trim() : null},
            ${String(nomeOriginal)},
            ${String(tipoMime || 'application/octet-stream')},
            ${extLower},
            ${Number(tamanhoBytes) || 0},
            ${String(urlArmazenamento)},
            ${capaUrl ? String(capaUrl) : null},
            ${categoriaId ? categoriaId : null}::uuid,
            ${Number(anoPublicacao) || new Date().getFullYear()},
            ${autor ? String(autor).trim() : null},
            ${departamento ? String(departamento).trim() : null},
            ${['rascunho', 'aprovado', 'arquivado'].includes(statusDoc) ? statusDoc : 'aprovado'},
            ${Array.isArray(tags) ? tags : []},
            1,
            ${Boolean(isConfidencial)},
            ${user.id}::uuid
          ) RETURNING id;
        `;

        const newArquivoId = insertedRows[0].id;

        await sql`
          INSERT INTO versoes_arquivos (
            arquivo_id, versao, url_armazenamento, tamanho_bytes, notas_alteracao, criado_por
          ) VALUES (
            ${newArquivoId}::uuid,
            1,
            ${String(urlArmazenamento)},
            ${Number(tamanhoBytes) || 0},
            'Versão inicial criada via Upload Multi-formato',
            ${user.id}::uuid
          );
        `;

        if (acessoGeral === 'publico') {
          const otherUsers = await sql`
            SELECT id FROM usuarios WHERE id <> ${user.id}::uuid AND ativo = true;
          `;
          for (const u of otherUsers) {
            await sql`
              INSERT INTO permissoes_arquivos (arquivo_id, usuario_id, pode_visualizar, pode_baixar, pode_editar)
              VALUES (${newArquivoId}::uuid, ${u.id}::uuid, true, true, false)
              ON CONFLICT (arquivo_id, usuario_id) DO NOTHING;
            `;
          }
        } else if (Array.isArray(permissoes)) {
          for (const p of permissoes) {
            await sql`
              INSERT INTO permissoes_arquivos (arquivo_id, usuario_id, pode_visualizar, pode_baixar, pode_editar)
              VALUES (
                ${newArquivoId}::uuid,
                ${p.usuario_id}::uuid,
                ${Boolean(p.pode_visualizar)},
                ${Boolean(p.pode_baixar)},
                ${Boolean(p.pode_editar)}
              )
              ON CONFLICT (arquivo_id, usuario_id) DO NOTHING;
            `;
          }
        }

        await sql`
          INSERT INTO logs_auditoria (usuario_id, arquivo_id, acao, ip_address, user_agent)
          VALUES (${user.id}::uuid, ${newArquivoId}::uuid, 'upload', ${ip}, ${userAgent});
        `;

        return jsonResponse({ success: true, id: newArquivoId }, 201);
      }

      return jsonResponse({ error: 'Ação inválida.' }, 400);
    } catch (err) {
      console.error('Erro em POST /api/acervo:', err);
      return jsonResponse({ error: 'Erro ao processar operação no acervo.' }, 500);
    }
  }

  if (req.method === 'PATCH') {
    const auth = await requireAuth(req, ['admin', 'editor']);
    if ('errorResponse' in auth) return auth.errorResponse;
    const user = auth.user;

    try {
      const body = await req.json();
      const { action, arquivoId } = body;
      if (!arquivoId) return jsonResponse({ error: 'arquivoId obrigatório.' }, 400);

      if (action === 'soft_delete') {
        await sql`
          UPDATE arquivos
          SET is_deleted = true, deleted_at = NOW()
          WHERE id = ${arquivoId}::uuid;
        `;
        await sql`
          INSERT INTO logs_auditoria (usuario_id, arquivo_id, acao, ip_address, user_agent)
          VALUES (${user.id}::uuid, ${arquivoId}::uuid, 'exclusao', ${ip}, ${userAgent});
        `;
        return jsonResponse({ success: true });
      }

      if (action === 'update_metadata') {
        const { descricao, departamento, anoPublicacao, status, tags } = body;
        await sql`
          UPDATE arquivos
          SET descricao = ${descricao ? String(descricao).trim() : null},
              departamento = ${departamento ? String(departamento).trim() : null},
              ano_publicacao = ${Number(anoPublicacao) || new Date().getFullYear()},
              status = ${['rascunho', 'aprovado', 'arquivado'].includes(status) ? status : 'aprovado'},
              tags = ${Array.isArray(tags) ? tags : []},
              updated_at = NOW()
          WHERE id = ${arquivoId}::uuid;
        `;
        await sql`
          INSERT INTO logs_auditoria (usuario_id, arquivo_id, acao, ip_address, user_agent)
          VALUES (${user.id}::uuid, ${arquivoId}::uuid, 'atualizacao_metadados_ia', ${ip}, ${userAgent});
        `;
        return jsonResponse({ success: true });
      }

      return jsonResponse({ error: 'Ação inválida.' }, 400);
    } catch (err) {
      console.error('Erro em PATCH /api/acervo:', err);
      return jsonResponse({ error: 'Erro ao atualizar arquivo.' }, 500);
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}
