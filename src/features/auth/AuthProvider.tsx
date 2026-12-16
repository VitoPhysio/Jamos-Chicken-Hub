import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import type { User } from '@supabase/supabase-js';
import { canViewOrders } from '@/features/admin/rules';

const AuthContext = createContext<{ user: User | null; ready: boolean; recovery: boolean; isAdmin: boolean }>({ user: null, ready: false, recovery: false, isAdmin: false });
export const useCustomerAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') { setRecovery(true); setUser(session?.user ?? null); setReady(true); return; }
      if (event === 'SIGNED_OUT') setRecovery(false);
      if (event !== 'INITIAL_SESSION' && event !== 'SIGNED_IN' && event !== 'SIGNED_OUT' && event !== 'USER_UPDATED') return;
      setUser(session?.user ?? null); setReady(true);
      if (event === 'INITIAL_SESSION') return;
      void router.invalidate();
      if (event !== 'SIGNED_OUT') void queryClient.invalidateQueries();
    });
    void supabase.auth.getUser().then(({ data }) => { if (active) { setUser(data.user); setReady(true); } });
    return () => { active = false; subscription.unsubscribe(); };
  }, [router, queryClient]);

  useEffect(() => {
    let active = true;
    setIsAdmin(false);
    if (!user) return () => { active = false; };
    void supabase.from('user_roles').select('role').eq('user_id', user.id).then(({ data }) => {
      if (active) setIsAdmin(canViewOrders((data ?? []).map(row => row.role)));
    });
    return () => { active = false; };
  }, [user]);

  return <AuthContext.Provider value={{ user, ready, recovery, isAdmin }}>{children}</AuthContext.Provider>;
}
