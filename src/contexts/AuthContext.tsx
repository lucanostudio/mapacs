import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, UserRole } from '@/types/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, senha: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUserRole: (userId: string, newRole: UserRole) => Promise<boolean>;
  toggleUserStatus: (userId: string, ativo: boolean) => Promise<boolean>;
  createUser: (nome: string, email: string, role: UserRole, senha: string) => Promise<{ success: boolean; error?: string }>;
  listUsers: () => Promise<User[]>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Validar sessão atual via cookie HttpOnly no servidor
    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth', {
          method: 'GET',
          credentials: 'include',
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user || null);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  const login = async (email: string, senha: string) => {
    try {
      if (!email || !senha) {
        return { success: false, error: 'Preencha o e-mail e a senha.' };
      }

      if (senha.length < 9) {
        return { success: false, error: 'A senha deve ter no mínimo 9 caracteres.' };
      }

      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          action: 'login',
          email: email.trim().toLowerCase(),
          senha,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'E-mail ou senha incorretos, ou usuário inativo.' };
      }

      setUser(data.user);
      return { success: true };
    } catch (err: any) {
      console.error('Erro no login:', err);
      return { success: false, error: 'Erro de conexão com o servidor. Tente novamente.' };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'logout' }),
      });
    } catch {
      // Ignora erro no logout
    } finally {
      setUser(null);
    }
  };

  const listUsers = async (): Promise<User[]> => {
    try {
      const res = await fetch('/api/users', {
        method: 'GET',
        credentials: 'include',
      });
      if (!res.ok) return [];
      const data = await res.json();
      return (data.users || []).map((r: any) => ({
        id: r.id,
        nome: r.nome,
        email: r.email,
        role: r.role as UserRole,
        ativo: r.ativo,
        created_at: r.created_at,
      }));
    } catch (err) {
      console.error('Erro ao listar usuários:', err);
      return [];
    }
  };

  const updateUserRole = async (userId: string, newRole: UserRole): Promise<boolean> => {
    try {
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId, newRole }),
      });
      return res.ok;
    } catch (err) {
      console.error('Erro ao atualizar papel do usuário:', err);
      return false;
    }
  };

  const toggleUserStatus = async (userId: string, ativo: boolean): Promise<boolean> => {
    try {
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId, ativo }),
      });
      return res.ok;
    } catch (err) {
      console.error('Erro ao alternar status do usuário:', err);
      return false;
    }
  };

  const createUser = async (nome: string, email: string, role: UserRole, senha: string) => {
    try {
      if (!nome || !email || !senha) {
        return { success: false, error: 'Preencha todos os campos obrigatórios.' };
      }
      if (senha.length < 9) {
        return { success: false, error: 'A senha deve conter pelo menos 9 caracteres.' };
      }

      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          nome: nome.trim(),
          email: email.trim().toLowerCase(),
          role,
          senha,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Não foi possível cadastrar o usuário.' };
      }
      return { success: true };
    } catch (err: any) {
      console.error('Erro ao criar usuário:', err);
      return { success: false, error: 'Não foi possível cadastrar o usuário.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        updateUserRole,
        toggleUserStatus,
        createUser,
        listUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
};
