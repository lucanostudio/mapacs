import { getSql, jsonResponse, requireAuth } from './_lib/security';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  if (req.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const auth = await requireAuth(req);
  if ('errorResponse' in auth) return auth.errorResponse;
  const user = auth.user;

  try {
    const sql = getSql();

    let arquivosRows: any[];
    if (user.role === 'admin') {
      arquivosRows = await sql`
        SELECT COUNT(*)::int AS count, COALESCE(SUM(tamanho_bytes), 0)::bigint AS total_bytes
        FROM arquivos
        WHERE is_deleted = false;
      `;
    } else {
      arquivosRows = await sql`
        SELECT COUNT(*)::int AS count, COALESCE(SUM(tamanho_bytes), 0)::bigint AS total_bytes
        FROM arquivos a
        WHERE a.is_deleted = false
          AND (
            a.criado_por = ${user.id}::uuid
            OR EXISTS (
              SELECT 1 FROM permissoes_arquivos pa
              WHERE pa.arquivo_id = a.id
                AND pa.usuario_id = ${user.id}::uuid
                AND pa.pode_visualizar = true
            )
          );
      `;
    }

    let statsWeek: any[] = [{ downloads_semana: 0, visualizacoes_semana: 0 }];
    let rankingRows: any[] = [];
    let logsRows: any[] = [];

    if (user.role === 'admin' || user.role === 'editor') {
      statsWeek = await sql`
        SELECT
          COUNT(CASE WHEN acao = 'download' THEN 1 END)::int AS downloads_semana,
          COUNT(CASE WHEN acao = 'visualizacao' THEN 1 END)::int AS visualizacoes_semana
        FROM logs_auditoria
        WHERE created_at >= NOW() - INTERVAL '7 days';
      `;

      if (user.role === 'admin') {
        rankingRows = await sql`
          SELECT
            a.id, a.titulo, a.nome_original, a.extensao, a.tipo_mime,
            a.is_confidencial, a.versao_atual,
            c.nome AS categoria_nome,
            (SELECT COUNT(*)::int FROM logs_auditoria WHERE arquivo_id = a.id AND acao = 'download') AS downloads_count,
            (SELECT COUNT(*)::int FROM logs_auditoria WHERE arquivo_id = a.id AND acao = 'visualizacao') AS visualizacoes_count
          FROM arquivos a
          LEFT JOIN categorias c ON c.id = a.categoria_id
          WHERE a.is_deleted = false
          ORDER BY (downloads_count * 2 + visualizacoes_count) DESC
          LIMIT 5;
        `;
      } else {
        rankingRows = await sql`
          SELECT
            a.id, a.titulo, a.nome_original, a.extensao, a.tipo_mime,
            a.is_confidencial, a.versao_atual,
            c.nome AS categoria_nome,
            (SELECT COUNT(*)::int FROM logs_auditoria WHERE arquivo_id = a.id AND acao = 'download') AS downloads_count,
            (SELECT COUNT(*)::int FROM logs_auditoria WHERE arquivo_id = a.id AND acao = 'visualizacao') AS visualizacoes_count
          FROM arquivos a
          LEFT JOIN categorias c ON c.id = a.categoria_id
          WHERE a.is_deleted = false
            AND (
              a.criado_por = ${user.id}::uuid
              OR EXISTS (
                SELECT 1 FROM permissoes_arquivos pa
                WHERE pa.arquivo_id = a.id
                  AND pa.usuario_id = ${user.id}::uuid
                  AND pa.pode_visualizar = true
              )
            )
          ORDER BY (downloads_count * 2 + visualizacoes_count) DESC
          LIMIT 5;
        `;
      }

      logsRows = await sql`
        SELECT
          l.id, l.acao, l.created_at,
          COALESCE(u.nome, 'Usuário Convidado') AS usuario_nome,
          a.titulo AS arquivo_titulo
        FROM logs_auditoria l
        LEFT JOIN usuarios u ON u.id = l.usuario_id
        LEFT JOIN arquivos a ON a.id = l.arquivo_id
        ORDER BY l.created_at DESC
        LIMIT 6;
      `;
    }

    let unreadCount = 0;
    if (user.role !== 'leitor') {
      try {
        const unreadRows = await sql`
          SELECT COUNT(*)::int AS count
          FROM announcements a
          WHERE NOT EXISTS (
            SELECT 1 FROM announcement_reads ar
            WHERE ar.announcement_id = a.id AND ar.usuario_id = ${user.id}::uuid
          );
        `;
        unreadCount = unreadRows[0]?.count || 0;
      } catch {
        unreadCount = 0;
      }
    }

    return jsonResponse({
      stats: {
        totalArquivos: arquivosRows[0]?.count || 0,
        totalBytes: Number(arquivosRows[0]?.total_bytes || 0),
        downloadsSemana: statsWeek[0]?.downloads_semana || 0,
        visualizacoesSemana: statsWeek[0]?.visualizacoes_semana || 0,
      },
      popularFiles: rankingRows,
      activities: logsRows,
      unreadCount,
    });
  } catch (err) {
    console.error('Erro em GET /api/dashboard:', err);
    return jsonResponse({ error: 'Erro ao carregar métricas do dashboard.' }, 500);
  }
}
