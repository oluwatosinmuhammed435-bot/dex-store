import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminAuthShell } from '../../components/AdminAuthShell';
import { Button, Input } from '../../components/ui';

export const AdminResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const { session, isAdmin, isLoading, clearPasswordRecovery } = useAuth();
  const { storeConfig } = useStoreData();
  const { showToast } = useToast();

  useDocumentTitle('Reset Password', storeConfig.brandName);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (newPassword.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter both fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setErrorMessage(error.message || 'Could not update password. Try requesting a fresh reset link.');
        setIsSubmitting(false);
        return;
      }

      clearPasswordRecovery();
      setIsCompleted(true);
      showToast({
        variant: 'success',
        title: 'Password updated',
        description: 'Your new administrator password is active.',
      });

      navigate(isAdmin ? '/admin' : '/admin/login', { replace: true });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'An unexpected error occurred while updating your password.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminAuthShell
      brandName={storeConfig.brandName}
      eyebrow="Password Recovery"
      title="Set a new password"
      subtitle="Choose a strong password of at least 8 characters to secure your administrator account."
      footer={
        <div className="flex items-center justify-center">
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#176B45] hover:text-[#123D2A] hover:underline font-semibold min-h-[36px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      }
    >
      {isLoading ? (
        <div className="py-8 flex flex-col items-center justify-center gap-3 text-center">
          <Loader2 className="w-6 h-6 text-[#176B45] animate-spin" aria-hidden="true" />
          <p className="text-xs sm:text-sm text-[#5C6B62] font-medium">
            Verifying reset link…
          </p>
        </div>
      ) : isCompleted ? (
        <div className="p-4 bg-[#EAF5EE] border border-[#B8DCC5] rounded-xl text-[#123D2A] text-xs sm:text-sm flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">Password Updated</p>
            <p className="mt-0.5 text-[#5C6B62]">Redirecting you to your administrator portal…</p>
          </div>
        </div>
      ) : !session ? (
        <div className="space-y-4">
          <div
            role="alert"
            className="flex items-start gap-2.5 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs sm:text-sm"
          >
            <KeyRound className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold">Reset link missing or expired</p>
              <p className="text-amber-800 leading-relaxed">
                This password reset link is invalid or has already expired. Return to the sign-in screen to request a fresh reset email.
              </p>
            </div>
          </div>

          <Link
            to="/admin/login"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[#FFFFFF] bg-[#176B45] rounded-xl hover:bg-[#123D2A] min-h-[48px] dex-press shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Return to Admin Sign In</span>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="flex-1 font-medium leading-relaxed">{errorMessage}</p>
            </div>
          )}

          <Input
            label="New Password"
            type={showNewPassword ? 'text' : 'password'}
            required
            autoComplete="new-password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            className="min-h-[48px]"
            leftIcon={<Lock className="w-4 h-4" aria-hidden="true" />}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="p-1.5 rounded-lg text-[#5C6B62] hover:text-[#123D2A] hover:bg-[#EAF5EE] transition-colors"
                aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
              >
                {showNewPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            }
          />

          <Input
            label="Confirm New Password"
            type={showConfirmPassword ? 'text' : 'password'}
            required
            autoComplete="new-password"
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter your new password"
            className="min-h-[48px]"
            leftIcon={<Lock className="w-4 h-4" aria-hidden="true" />}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="p-1.5 rounded-lg text-[#5C6B62] hover:text-[#123D2A] hover:bg-[#EAF5EE] transition-colors"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            }
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            className="min-h-[48px]"
            isLoading={isSubmitting}
          >
            {isSubmitting ? 'Updating Password…' : 'Save New Password'}
          </Button>
        </form>
      )}
    </AdminAuthShell>
  );
};
