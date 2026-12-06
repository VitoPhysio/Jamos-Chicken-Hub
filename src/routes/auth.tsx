import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { useCustomerAuth } from '../features/auth/AuthProvider';
import { actionClass, inputClass, pageClass, pageHead, Failure } from '../features/ordering/ui';
export const Route = createFileRoute('/auth')({ head: () => pageHead('Sign in', 'Sign in or create a customer account at Jamos Chicken Hub.'), component: Auth });
function Auth() {
  const { user, ready } = useCustomerAuth(); const navigate = useNavigate();
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin'); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [note, setNote] = useState('');
  const mutation = useMutation({ mutationFn: async () => {
    setNote(''); const address = z.email().max(255).parse(email.trim());
    if (mode === 'reset') { const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: `${window.location.origin}/reset-password` }); if (error) throw new Error('The reset email could not be sent. Try again.'); setNote('If an account exists, check your email for a password reset link.'); return; }
    z.string().min(mode === 'signup' ? 8 : 1, 'Use at least 8 characters for your password.').max(128).parse(password);
    if (mode === 'signup') { const { data, error } = await supabase.auth.signUp({ email: address, password, options: { emailRedirectTo: window.location.origin } }); if (error) throw new Error('Registration could not be completed. Try again or sign in if you already have an account.'); if (!data.session) { setNote('Check your email to confirm your account before signing in.'); return; } }
    else { const { error } = await supabase.auth.signInWithPassword({ email: address, password }); if (error) throw new Error('Sign-in failed. Check your email, password, and email confirmation.'); }
    await navigate({ to: '/account' });
  } });
  return <section className={`${pageClass} max-w-lg`}><p className="text-sm font-bold uppercase tracking-widest text-accent">Welcome to JAMOS</p><h1 className="mt-2 font-display text-4xl font-bold text-primary">{mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create an account' : 'Reset your password'}</h1><p className="mt-3 text-muted-foreground">Your chicken orders, all in one place.</p>
    {user ? <div className="mt-6"><p>You’re signed in.</p><Link to="/account" className={`${actionClass} mt-4`}>My account</Link></div> : <><form onSubmit={e => { e.preventDefault(); mutation.mutate(); }} className="mt-7 space-y-5"><label className="block text-sm font-semibold">Email address<input type="email" required maxLength={255} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className={inputClass} /></label>{mode !== 'reset' && <label className="block text-sm font-semibold">Password<input type="password" required minLength={mode === 'signup' ? 8 : 1} maxLength={128} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} className={inputClass} /></label>}{mutation.error && <Failure error={mutation.error instanceof z.ZodError ? new Error(mutation.error.issues[0]?.message ?? 'Check your details.') : mutation.error} />}{note && <p role="status" className="rounded-lg bg-secondary p-4 text-primary">{note}</p>}<button disabled={!ready || mutation.isPending} className={`${actionClass} w-full`}>{mutation.isPending ? 'Please wait…' : mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}</button></form><div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-accent"><button onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); mutation.reset(); setNote(''); }}>{mode === 'signup' ? 'Already have an account? Sign in' : 'Create an account'}</button><button onClick={() => { setMode(mode === 'reset' ? 'signin' : 'reset'); mutation.reset(); setNote(''); }}>{mode === 'reset' ? 'Back to sign in' : 'Forgot password?'}</button></div></>}
    <Link to="/shop" className="mt-8 inline-block text-sm text-muted-foreground">Continue shopping without an account →</Link></section>;
}
