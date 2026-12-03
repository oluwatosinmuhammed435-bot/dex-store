import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useStoreData } from '../../context/StoreDataContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import {
  Lock,
  User,
  AlertCircle,
  Info,
  ArrowLeft,
  CheckCircle2,
  Mail,
  Eye,
  EyeOff,
} from 'lucide-react';
import { AdminAuthShell } from '../../components/AdminAuthShell';
import { Button, Input } from '../../components/ui';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signInWithEmail, user, isAdmin, isConfigured } = useAuth();
  const { storeConfig } = useStoreData();

  useDocumentTitle('Admin Sign In', storeConfig.brandName);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [showResetForm, setShowResetForm] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);

  React.useEffect(() => {
    if (user && isAdmin) {
      const target = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/admin';
      navigate(target, { replace: true });
    }
  }, [user, isAdmin, navigate, location]);

  const formatAuthError = (message: string): string => {
    const lower = message.toLowerCase();
    if (lower.includes('invalid login credentials')) {
      return 'Invalid email or password. Please verify your administrator credentials.';
    }
    if (lower.includes('email not confirmed')) {
      return 'Your email address is not confirmed yet. Confirm this account in Authentication → Users before signing in.';
    }
    if (lower.includes('failed to fetch') || lower.includes('network')) {
      return 'Unable to reach the authentication service. Check your internet connection and environment configuration.';
    }
    return message;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const { error, isAdmin: userIsAdmin } = await signInWithEmail(email.trim(), password);
    setIsSubmitting(false);

    if (error) {
      setErrorMessage(formatAuthError(error.message));
      return;
    }

    if (!userIsAdmin) {
      navigate('/admin');
      return;
    }

    const target = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/admin';
    navigate(target, { replace: true });
  };

  const handleSendResetEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setResetEmailSent(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Enter your administrator email address first.');
      return;
    }

    if (!isConfigured) {
      setErrorMessage('Authentication environment variables are not configured.');
      return;
    }

    setIsSendingReset(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });
      if (error) {
        setErrorMessage(formatAuthError(error.message));
      } else {
        setResetEmailSent(true);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to send password reset email.'
      );
    } finally {
      setIsSendingReset(false);
    }
  };

  return (
    <AdminAuthShell
      brandName={storeConfig.brandName}
      eyebrow={showResetForm ? 'Password Recovery' : 'Administrator Access'}
      title={showResetForm ? 'Reset your password' : 'Welcome back'}
      subtitle={
        showResetForm
          ? 'Enter your administrator email and we will send a secure link to choose a new password.'
          : 'Sign in to manage products, categories, pricing, and store settings.'
      }
      footer={
        <div className="flex items-center justify-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#176B45] hover:text-[#123D2A] hover:underline font-semibold min-h-[36px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Return to Storefront</span>
          </Link>
        </div>
      }
    >
      {!isConfigured && (
        <div className="flex items-start gap-2.5 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">Environment Notice</p>
            <p className="mt-0.5 text-amber-800">
              Add <code className="font-mono bg-amber-100 px-1 rounded">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-mono bg-amber-100 px-1 rounded">VITE_SUPABASE_ANON_KEY</code> to enable live sign-in.
            </p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="flex-1 font-medium leading-relaxed">{errorMessage}</p>
        </div>
      )}

      {resetEmailSent && showResetForm && (
        <div className="flex items-start gap-2.5 p-3.5 bg-[#EAF5EE] border border-[#B8DCC5] rounded-xl text-[#123D2A] text-xs">
          <CheckCircle2 className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">Reset link sent</p>
            <p className="mt-0.5 text-[#5C6B62]">
              Check your inbox for the password reset email and open the link to choose a new password.
            </p>
          </div>
        </div>
      )}

      {showResetForm ? (
        <form onSubmit={handleSendResetEmail} className="space-y-4">
          <Input
            label="Administrator Email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@dexstores.com"
            className="min-h-[48px]"
            leftIcon={<Mail className="w-4 h-4" aria-hidden="true" />}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            className="min-h-[48px]"
            isLoading={isSendingReset}
          >
            {isSendingReset ? 'Sending Reset Link…' : 'Send Password Reset Link'}
          </Button>

          <button
            type="button"
            onClick={() => {
              setShowResetForm(false);
              setErrorMessage(null);
              setResetEmailSent(false);
            }}
            className="w-full text-center text-xs sm:text-sm font-semibold text-[#176B45] hover:text-[#123D2A] hover:underline py-2 min-h-[40px]"
          >
            Back to Sign In
          </button>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@dexstores.com"
            className="min-h-[48px]"
            leftIcon={<User className="w-4 h-4" aria-hidden="true" />}
          />

          <div className="space-y-1.5">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="min-h-[48px]"
              leftIcon={<Lock className="w-4 h-4" aria-hidden="true" />}
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="p-1.5 rounded-lg text-[#5C6B62] hover:text-[#123D2A] hover:bg-[#EAF5EE] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              }
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowResetForm(true);
                  setErrorMessage(null);
                  setResetEmailSent(false);
                }}
                className="text-xs font-semibold text-[#176B45] hover:text-[#123D2A] hover:underline py-1"
              >
                Forgot password?
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            className="min-h-[48px]"
            isLoading={isSubmitting}
          >
            {isSubmitting ? 'Signing In…' : 'Sign In as Administrator'}
          </Button>
        </form>
      )}
    </AdminAuthShell>
  );
};
