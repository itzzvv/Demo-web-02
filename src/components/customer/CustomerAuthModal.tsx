import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, User, Phone, ArrowRight, Sparkles, AlertCircle, CheckCircle2, ShieldCheck, RefreshCw, Clock } from 'lucide-react';
import { customerSignIn, customerSignUp, customerResetPassword, customerResendConfirmation } from '../../lib/customerAuth';
import { CustomerProfile } from '../../types';

interface CustomerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess?: (profile: CustomerProfile) => void;
  onSuccess?: (profile: CustomerProfile) => void;
  initialMode?: 'signin' | 'signup' | 'forgot_password';
}

export const CustomerAuthModal: React.FC<CustomerAuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
  onSuccess,
  initialMode = 'signin',
}) => {
  const handleSuccess = (profile: CustomerProfile) => {
    if (onSuccess) onSuccess(profile);
    if (onAuthSuccess) onAuthSuccess(profile);
  };
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot_password'>(initialMode);
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  
  // State
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showResendBtn, setShowResendBtn] = useState(false);

  // Cooldown countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  if (!isOpen) return null;

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setPhone('');
    setErrorMsg(null);
    setSuccessMsg(null);
    setShowResendBtn(false);
  };

  const handleSwitchMode = (newMode: 'signin' | 'signup' | 'forgot_password') => {
    setMode(newMode);
    setErrorMsg(null);
    setSuccessMsg(null);
    setShowResendBtn(false);
  };

  const handleResendConfirmation = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address first.');
      return;
    }
    if (resendCooldown > 0) return;

    setIsResending(true);
    const res = await customerResendConfirmation(cleanEmail);
    setIsResending(false);
    if (res.error) {
      setErrorMsg(res.error);
      setResendCooldown(60);
    } else {
      setSuccessMsg(`Confirmation email resent to ${cleanEmail}. Please check your inbox & spam folder!`);
      setResendCooldown(60);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setShowResendBtn(false);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot_password') {
      setIsLoading(true);
      const res = await customerResetPassword(cleanEmail);
      setIsLoading(false);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setSuccessMsg(`A password reset link has been dispatched to ${cleanEmail}. Check your inbox!`);
      }
      return;
    }

    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup') {
      const cleanName = fullName.trim();
      if (!cleanName) {
        setErrorMsg('Please enter your full name.');
        return;
      }

      setIsLoading(true);
      const res = await customerSignUp(cleanEmail, password, cleanName, phone.trim());
      setIsLoading(false);

      if (res.error) {
        setErrorMsg(res.error);
        if (res.requiresEmailConfirmation) {
          setShowResendBtn(true);
          setResendCooldown(60);
        }
      } else if (res.requiresEmailConfirmation) {
        setSuccessMsg(res.message || 'Account created successfully. Please check your email and confirm your email address before signing in.');
        setShowResendBtn(true);
        setResendCooldown(60);
        setPassword('');
      } else if (res.profile) {
        setSuccessMsg('Account created successfully! Welcome to Zaika Heritage.');
        setTimeout(() => {
          handleSuccess(res.profile!);
          onClose();
          resetForm();
        }, 600);
      }
    } else if (mode === 'signin') {
      setIsLoading(true);
      const res = await customerSignIn(cleanEmail, password);
      setIsLoading(false);

      if (res.error) {
        setErrorMsg(res.error);
        if (res.requiresEmailConfirmation) {
          setShowResendBtn(true);
        }
      } else if (res.profile) {
        handleSuccess(res.profile);
        onClose();
        resetForm();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-[#DFCBB9]/70 animate-in fade-in zoom-in-95 duration-200">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-[#5B2113] via-[#702E1B] to-[#8C3A24] px-6 py-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-amber-200 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Patron Access</span>
          </div>

          <h2 className="font-serif text-2xl font-bold">
            {mode === 'signin' && 'Welcome Back'}
            {mode === 'signup' && 'Create Your Account'}
            {mode === 'forgot_password' && 'Reset Password'}
          </h2>
          <p className="text-xs text-stone-200 mt-1">
            {mode === 'signin' && 'Sign in to access your orders, track shipments, and manage saved addresses.'}
            {mode === 'signup' && 'Join the Zaika Heritage family to enjoy seamless checkouts and order history.'}
            {mode === 'forgot_password' && 'Enter your email to receive recovery instructions.'}
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
              {showResendBtn && (
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={isResending || resendCooldown > 0}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-100 hover:bg-red-200 text-red-800 text-[11px] font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {resendCooldown > 0 ? (
                    <>
                      <Clock className="w-3 h-3 text-red-700" />
                      <span>Resend available in {resendCooldown}s</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`} />
                      <span>{isResending ? 'Resending...' : 'Resend Verification Email'}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Success Message */}
          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl space-y-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
              {showResendBtn && (
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleResendConfirmation}
                    disabled={isResending || resendCooldown > 0}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[11px] font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {resendCooldown > 0 ? (
                      <>
                        <Clock className="w-3 h-3 text-emerald-800" />
                        <span>Resend available in {resendCooldown}s</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`} />
                        <span>{isResending ? 'Resending...' : 'Resend Verification Email'}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('signin')}
                    className="text-[11px] font-bold text-emerald-900 hover:underline cursor-pointer"
                  >
                    Go to Sign In
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Full Name Field (Sign Up Only) */}
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Rameshwar Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#8C3A24]/30 focus:border-[#8C3A24]"
                />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="email"
                required
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#8C3A24]/30 focus:border-[#8C3A24]"
              />
            </div>
          </div>

          {/* Phone Field (Sign Up Only) */}
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#8C3A24]/30 focus:border-[#8C3A24]"
                />
              </div>
            </div>
          )}

          {/* Password Field (Sign In & Sign Up) */}
          {mode !== 'forgot_password' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-stone-700">
                  Password <span className="text-red-500">*</span>
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('forgot_password')}
                    className="text-[11px] font-semibold text-[#8C3A24] hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#8C3A24]/30 focus:border-[#8C3A24]"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-[#8C3A24] hover:bg-[#702E1B] text-white text-xs font-bold rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>
                  {mode === 'signin' && 'Sign In to Account'}
                  {mode === 'signup' && 'Create Account'}
                  {mode === 'forgot_password' && 'Send Recovery Email'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Mode Switchers */}
          <div className="pt-3 border-t border-stone-100 text-center text-xs text-stone-600">
            {mode === 'signin' && (
              <p>
                Don't have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => handleSwitchMode('signup')}
                  className="font-bold text-[#8C3A24] hover:underline cursor-pointer"
                >
                  Create one now
                </button>
              </p>
            )}
            {mode === 'signup' && (
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => handleSwitchMode('signin')}
                  className="font-bold text-[#8C3A24] hover:underline cursor-pointer"
                >
                  Sign in here
                </button>
              </p>
            )}
            {mode === 'forgot_password' && (
              <p>
                Remembered your password?{' '}
                <button
                  type="button"
                  onClick={() => handleSwitchMode('signin')}
                  className="font-bold text-[#8C3A24] hover:underline cursor-pointer"
                >
                  Back to Sign In
                </button>
              </p>
            )}
          </div>
        </form>

        {/* Trust Footer */}
        <div className="bg-[#FAF7F2] px-6 py-3 border-t border-[#DFCBB9]/50 flex items-center justify-center gap-2 text-[11px] text-stone-500">
          <ShieldCheck className="w-3.5 h-3.5 text-[#8C3A24]" />
          <span>Encrypted with Supabase Auth. Orders stay private.</span>
        </div>
      </div>
    </div>
  );
};
