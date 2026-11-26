import {
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  getClientIp,
  getSessionUserFromCookieHeader,
  getSql,
  isHttpsRequest,
  jsonResponse,
  signSessionToken,
  UserRole,
} from './_lib/security';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  const isSecure = isHttpsRequest(req);

  if (req.method === 'GET') {
    try {
      const user = await getSessionUserFromCookieHeader(req.headers.get('cookie'));
      if (!user) {
        return jsonResponse({ user: null }, 401);
      }
      return jsonResponse({ user });
    } catch (err) {
      console.error('Erro em GET /api/auth:', err);
      return jsonResponse({ error: 'Erro ao validar sessão.' }, 500);
    }
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const body = await req.json();
    const action = body?.action;

    if (action === 'logout') {
      try {
        const user = await getSessionUserFromCookieHeader(req.headers.get('cookie'));
        if (user) {
          const sql = getSql();
          await sql`
            INSERT INTO logs_auditoria (usuario_id, acao, ip_address, user_agent)
            VALUES (${user.id}::uuid, 'logout', ${getClientIp(req)}, ${req.headers.get('user-agent') || ''});
          `;
        }
      } catch {
        // Ignora erro de auditoria no logout
      }

      return jsonResponse(
        { success: true },
        200,
        { 'Set-Cookie': buildClearSessionCookieHeader(isSecure) }
      );
    }

    if (action === 'login') {
      const email = String(body?.email || '').trim().toLowerCase();
      const senha = String(body?.senha || '');
      const clientIp = getClientIp(req);
      const userAgent = req.headers.get('user-agent') || '';

      if (!email || !senha) {
        return jsonResponse({ success: false, error: 'Preencha o e-mail e a senha.' }, 400);
      }
      if (senha.length < 9) {
        return jsonResponse({ success: false, error: 'A senha deve ter no mínimo 9 caracteres.' }, 400);
      }

      const sql = getSql();

      // Rate limit: máximo de 5 tentativas falhas nos últimos 15 minutos por IP
      const recentFailures = await sql`
        SELECT COUNT(*)::int AS tentativas
        FROM logs_auditoria
        WHERE acao = 'login_falha'
          AND ip_address = ${clientIp}
          AND created_at >= NOW() - INTERVAL '15 minutes';
      `;

      if ((recentFailures[0]?.tentativas || 0) >= 5) {
        return jsonResponse(
          {
            success: false,
            error: 'Muitas tentativas de login. Aguarde 15 minutos antes de tentar novamente.',
          },
          429
        );
      }

      const rows = await sql`
        SELECT id, nome, email, role, ativo, created_at
        FROM usuarios
        WHERE email = ${email}
          AND ativo = true
          AND senha_hash IS NOT NULL
          AND senha_hash = crypt(${senha}, senha_hash)
        LIMIT 1;
      `;

      if (!rows || rows.length === 0) {
        try {
          await sql`
            INSERT INTO logs_auditoria (acao, ip_address, user_agent)
            VALUES ('login_falha', ${clientIp}, ${userAgent});
          `;
        } catch {
          // Ignora falha ao gravar log de tentativa
        }
        return jsonResponse(
          { success: false, error: 'E-mail ou senha incorretos, ou usuário inativo.' },
          401
        );
      }

      const userData = {
        id: rows[0].id as string,
        nome: rows[0].nome as string,
        email: rows[0].email as string,
        role: rows[0].role as UserRole,
        ativo: Boolean(rows[0].ativo),
        created_at: rows[0].created_at as string,
      };

      const token = await signSessionToken(userData.id);

      try {
        await sql`
          INSERT INTO logs_auditoria (usuario_id, acao, ip_address, user_agent)
          VALUES (${userData.id}::uuid, 'login', ${clientIp}, ${userAgent});
        `;
      } catch (err) {
        console.warn('Falha ao gravar log de auditoria no login:', err);
      }

      return jsonResponse(
        { success: true, user: userData },
        200,
        { 'Set-Cookie': buildSessionCookieHeader(token, isSecure) }
      );
    }

    return jsonResponse({ error: 'Ação inválida.' }, 400);
  } catch (err: any) {
    console.error('Erro em POST /api/auth:', err);
    const msg = String(err?.message || '');
    if (msg.startsWith('ENV_MISSING:')) {
      const varName = msg.split(':')[1];
      return jsonResponse(
        {
          success: false,
          error: `Configuração do servidor incompleta: configure a variável ${varName} no painel da Vercel.`,
        },
        500
      );
    }
    return jsonResponse({ success: false, error: 'Erro interno de autenticação.' }, 500);
  }
}
