import { escapeHtml, getClientIp, getSql, jsonResponse, requireAuth } from './_lib/security';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const auth = await requireAuth(req, ['admin', 'editor']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const { announcementId, title, contentHtml } = await req.json();

    if (!announcementId || !title) {
      return jsonResponse({ error: 'Dados obrigatórios ausentes.' }, 400);
    }

    const sql = getSql();

    // Verificar se o comunicado realmente existe no banco
    const existing = await sql`
      SELECT id FROM announcements WHERE id = ${announcementId}::uuid LIMIT 1;
    `;
    if (!existing || existing.length === 0) {
      return jsonResponse({ error: 'Comunicado não encontrado.' }, 404);
    }

    const colaboradores = await sql`
      SELECT id, nome, email
      FROM usuarios
      WHERE role = 'colaborador' AND ativo = true AND email IS NOT NULL;
    `;

    const emails = colaboradores.map((c: any) => c.email).filter(Boolean);
    const safeTitle = escapeHtml(String(title).trim());
    const subject = `[Novo Comunicado] ${String(title).trim()}`;
    const plainSummary = escapeHtml(
      String(contentHtml || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 280)
    );

    let dispatchStatus = 'simulado_sem_provedor';

    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.EMAIL_FROM || 'comunicados@scalasystem.com.br';
    const appUrl = process.env.APP_URL || 'https://scalasystem.vercel.app/comunicados';

    if (resendKey && emails.length > 0) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: emails,
          subject,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b;">
              <h2 style="color: #013375;">${safeTitle}</h2>
              <p>${plainSummary}${plainSummary.length >= 280 ? '...' : ''}</p>
              <p style="margin-top: 24px;">
                <a href="${escapeHtml(appUrl)}" style="background: #013375; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: bold;">
                  Acessar Comunicado Completo
                </a>
              </p>
            </div>
          `,
        }),
      });

      dispatchStatus = res.ok ? 'enviado' : `erro_provedor_${res.status}`;
    }

    await sql`
      INSERT INTO logs_auditoria (usuario_id, acao, ip_address, user_agent)
      VALUES (
        ${auth.user.id}::uuid,
        ${`comunicado_email:${dispatchStatus}:${emails.length}_destinatarios`},
        ${getClientIp(req)},
        'api/notificar-comunicado'
      );
    `;

    return jsonResponse({
      success: true,
      recipientsCount: emails.length,
      status: dispatchStatus,
      subject,
    });
  } catch (err: any) {
    console.error('Erro em /api/notificar-comunicado:', err);
    return jsonResponse({ error: err?.message || 'Erro interno' }, 500);
  }
}
