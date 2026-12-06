import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { useCustomerAuth } from '../features/auth/AuthProvider';
import { actionClass, inputClass, pageClass, pageHead, Failure } from '../features/ordering/ui';
export const Route = createFileRoute('/reset-password')({ head: () => pageHead('Reset password', 'Set a new password using your secure recovery link.'), component: ResetPassword });
function ResetPassword() {
  const { recovery: recoveryEvent } = useCustomerAuth();
  const [recovery, setRecovery] = useState(false); const [ready, setReady] = useState(false); const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState('');
  useEffect(() => { const hash = new URLSearchParams(window.location.hash.slice(1)); const query = new URLSearchParams(window.location.search); const isRecovery = recoveryEvent || hash.get('type') === 'recovery' || query.get('type') === 'recovery'; void supabase.auth.getUser().then(({ data }) => { setRecovery(isRecovery && !!data.user); setReady(true); }); }, [recoveryEvent]);
  const mutation = useMutation({ mutationFn: async () => { if (!recovery) throw new Error('Open the password reset link from your email.'); z.string().min(8).max(128).parse(password); if (password !== confirm) throw new Error('Passwords must match.'); const { error } = await supabase.auth.updateUser({ password }); if (error) throw new Error('The password could not be changed. Request a new reset link.'); } });
  return <section className={`${pageClass} max-w-lg`}><h1 className="font-display text-3xl font-bold text-primary">Set a new password</h1>{!ready ? <p className="mt-4">Checking recovery link…</p> : !recovery ? <p className="mt-4">This recovery link is missing or expired. <Link to="/auth" className="font-bold text-accent">Request a new reset link</Link>.</p> : mutation.isSuccess ? <p role="status" className="mt-6">Your password has been updated. <Link to="/account" className="font-bold text-accent">Go to your account</Link>.</p> : <form onSubmit={e => { e.preventDefault(); mutation.mutate(); }} className="mt-6 space-y-5"><label className="block">New password<input type="password" minLength={8} maxLength={128} required autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} className={inputClass} /></label><label className="block">Confirm new password<input type="password" minLength={8} maxLength={128} required autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} className={inputClass} /></label>{mutation.error && <Failure error={mutation.error} />}<button disabled={mutation.isPending} className={actionClass}>Update password</button></form>}</section>;
}
