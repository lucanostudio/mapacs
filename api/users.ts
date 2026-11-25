import { getSql, jsonResponse, requireAuth, UserRole } from './_lib/security';

export const config = {
  runtime: 'edge',
};

const VALID_ROLES: UserRole[] = ['admin', 'editor', 'colaborador', 'leitor'];

export default async function handler(req: Request) {
  if (req.method === 'GET') {
    const auth = await requireAuth(req, ['admin', 'editor']);
    if ('errorResponse' in auth) return auth.errorResponse;

    try {
      const sql = getSql();
      const rows = await sql`
        SELECT id, nome, email, role, ativo, created_at
        FROM usuarios
        ORDER BY created_at DESC;
      `;
      return jsonResponse({ users: rows });
    } catch (err) {
      console.error('Erro em GET /api/users:', err);
      return jsonResponse({ error: 'Erro ao listar usuários.' }, 500);
    }
  }

  if (req.method === 'POST') {
    const auth = await requireAuth(req, ['admin']);
    if ('errorResponse' in auth) return auth.errorResponse;

    try {
      const { nome, email, role, senha } = await req.json();
      if (!nome || !email || !senha) {
        return jsonResponse({ success: false, error: 'Preencha todos os campos obrigatórios.' }, 400);
      }
      if (String(senha).length < 9) {
        return jsonResponse({ success: false, error: 'A senha deve conter pelo menos 9 caracteres.' }, 400);
      }
      if (!VALID_ROLES.includes(role)) {
        return jsonResponse({ success: false, error: 'Papel inválido.' }, 400);
      }

      const sql = getSql();
      await sql`
        INSERT INTO usuarios (nome, email, role, ativo, senha_hash)
        VALUES (
          ${String(nome).trim()},
          ${String(email).trim().toLowerCase()},
          ${role}::user_role,
          true,
          crypt(${String(senha)}, gen_salt('bf'))
        );
      `;
      return jsonResponse({ success: true }, 201);
    } catch (err: any) {
      console.error('Erro em POST /api/users:', err);
      if (err?.message && err.message.includes('unique')) {
        return jsonResponse({ success: false, error: 'Este e-mail já está cadastrado no sistema.' }, 409);
      }
      return jsonResponse({ success: false, error: 'Não foi possível cadastrar o usuário.' }, 500);
    }
  }

  if (req.method === 'PATCH') {
    const auth = await requireAuth(req, ['admin']);
    if ('errorResponse' in auth) return auth.errorResponse;

    try {
      const { userId, newRole, ativo } = await req.json();
      if (!userId) {
        return jsonResponse({ error: 'userId obrigatório.' }, 400);
      }

      const sql = getSql();

      if (newRole !== undefined) {
        if (!VALID_ROLES.includes(newRole)) {
          return jsonResponse({ error: 'Papel inválido.' }, 400);
        }
        await sql`
          UPDATE usuarios
          SET role = ${newRole}::user_role
          WHERE id = ${userId}::uuid;
        `;
        return jsonResponse({ success: true });
      }

      if (typeof ativo === 'boolean') {
        if (userId === auth.user.id && !ativo) {
          return jsonResponse({ error: 'Não é permitido desativar a própria conta.' }, 400);
        }
        await sql`
          UPDATE usuarios
          SET ativo = ${ativo}
          WHERE id = ${userId}::uuid;
        `;
        return jsonResponse({ success: true });
      }

      return jsonResponse({ error: 'Nenhuma alteração informada.' }, 400);
    } catch (err) {
      console.error('Erro em PATCH /api/users:', err);
      return jsonResponse({ error: 'Erro ao atualizar usuário.' }, 500);
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}
