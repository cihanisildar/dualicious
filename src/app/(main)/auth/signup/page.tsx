'use client';

import { useState } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import PageBackground from '@/components/ui/PageBackground';
import { signUp, signInWithGoogle } from '@/app/actions/auth';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';

export default function SignUpPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    agreeToTerms?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const fullName = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    const agreeToTerms = formData.get('agreeToTerms') === 'on';

    // Client-side validation
    const newErrors: typeof errors = {};

    if (!fullName?.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (fullName.trim().length < 2) {
      newErrors.fullName = 'Name must be at least 2 characters';
    }

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/.test(password)) {
      newErrors.password = 'Password must include uppercase, lowercase, and number';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms and conditions';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const result = await signUp(formData);
      
      if (result?.error) {
        toast.error(result.error);
        setIsLoading(false);
      } else if (result?.message) {
        toast.success(result.message);
        setIsLoading(false);
        router.push('/auth/signin');
      } else {
        toast.success('Account created successfully!');
        // Redirect happens in server action
      }
    } catch (error) {
      console.error('Sign up error:', error);
      toast.error('An unexpected error occurred');
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      setIsLoading(true);
      const result = await signInWithGoogle();
      
      if (result?.error) {
        toast.error(result.error);
        setIsLoading(false);
      }
      // Redirect happens automatically
    } catch (error) {
      console.error('Google sign up error:', error);
      toast.error('Failed to sign up with Google');
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'password') {
      setPassword(value);
    }
    
    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const getPasswordStrength = () => {
    if (!password) return { strength: 0, label: '', color: '' };

    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    if (strength <= 2) return { strength, label: 'Weak', color: 'bg-red-500' };
    if (strength <= 3) return { strength, label: 'Medium', color: 'bg-yellow-500' };
    return { strength, label: 'Strong', color: 'bg-green-500' };
  };

  const passwordStrength = getPasswordStrength();

  return (
    <main className="relative min-h-screen overflow-hidden">
      <PageBackground />

      {/* Main Content Overlay */}
      <div className="relative z-10 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Header */}
          <div className="text-center">
            <Link href="/" className="inline-block">
              <h1 className="text-6xl md:text-7xl font-bold text-white mb-1 leading-none tracking-tight font-barlow">DUELICIOUS</h1>
            </Link>
            <h2 className="text-3xl md:text-4xl font-bold text-orange-400 mb-2 uppercase tracking-tight font-barlow">{t('auth.joinChallenge')}</h2>
            <p className="text-gray-400 uppercase tracking-tight">{t('auth.signUpDesc')}</p>
          </div>

          {/* Sign Up Form */}
          <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-800 hover:border-orange-400/30 transition-all duration-300">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                {t('auth.fullName')}
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                onChange={handleInputChange}
                className={`w-full px-4 py-3 rounded-xl border text-white placeholder-gray-500 ${
                  errors.fullName ? 'border-red-400 bg-red-900/20' : 'border-gray-700 bg-black/40 hover:border-orange-400/30'
                } focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all`}
                placeholder="John Doe"
              />
              {errors.fullName && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                  <span>⚠️</span> {errors.fullName}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                {t('auth.emailAddress')}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                onChange={handleInputChange}
                className={`w-full px-4 py-3 rounded-xl border text-white placeholder-gray-500 ${
                  errors.email ? 'border-red-400 bg-red-900/20' : 'border-gray-700 bg-black/40 hover:border-orange-400/30'
                } focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all`}
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                  <span>⚠️</span> {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                {t('auth.password')}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 rounded-xl border text-white placeholder-gray-500 ${
                  errors.password ? 'border-red-400 bg-red-900/20' : 'border-gray-700 bg-black/40 hover:border-orange-400/30'
                } focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all`}
                placeholder="••••••••"
              />
              {password && !errors.password && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-400 uppercase tracking-tight">{t('auth.passwordStrength')}</span>
                    <span className={`text-xs font-semibold uppercase tracking-tight ${
                      passwordStrength.strength <= 2 ? 'text-red-400' :
                      passwordStrength.strength <= 3 ? 'text-orange-400' : 'text-green-400'
                    }`}>
                      {passwordStrength.label}
                    </span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        passwordStrength.strength <= 2 ? 'bg-red-400' :
                        passwordStrength.strength <= 3 ? 'bg-orange-400' : 'bg-green-400'
                      }`}
                      style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
              {errors.password && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                  <span>⚠️</span> {errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                {t('auth.confirmPassword')}
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                onChange={handleInputChange}
                className={`w-full px-4 py-3 rounded-xl border text-white placeholder-gray-500 ${
                  errors.confirmPassword ? 'border-red-400 bg-red-900/20' : 'border-gray-700 bg-black/40 hover:border-orange-400/30'
                } focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all`}
                placeholder="••••••••"
              />
              {errors.confirmPassword && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                  <span>⚠️</span> {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Terms and Conditions */}
            <div>
              <div className="flex items-start">
                <input
                  id="agreeToTerms"
                  name="agreeToTerms"
                  type="checkbox"
                  className="h-4 w-4 mt-1 text-orange-400 focus:ring-orange-400 border-gray-700 bg-black/40 rounded cursor-pointer"
                />
                <label htmlFor="agreeToTerms" className="ml-2 block text-sm text-gray-400 cursor-pointer uppercase tracking-tight">
                  {t('auth.iAgreeTo')}{' '}
                  <Link href="/terms" className="text-orange-400 hover:text-orange-500 font-medium">
                    {t('auth.termsAndConditions')}
                  </Link>
                  {' '}{t('auth.and')}{' '}
                  <Link href="/privacy" className="text-orange-400 hover:text-orange-500 font-medium">
                    {t('auth.privacyPolicy')}
                  </Link>
                </label>
              </div>
              {errors.agreeToTerms && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                  <span>⚠️</span> {errors.agreeToTerms}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full py-3 text-base font-semibold"
              loading={isLoading}
              loadingText={t('common.creatingAccount')}
            >
              {t('auth.createAccount')}
            </Button>
          </form>

          {/* Divider */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-black/40 text-gray-400 uppercase tracking-tight">{t('auth.signUpWith')}</span>
              </div>
            </div>

            {/* Social Sign Up */}
            <div className="mt-6">
              <button
                type="button"
                onClick={handleGoogleSignUp}
                disabled={isLoading}
                className="w-full inline-flex justify-center items-center gap-2 px-4 py-3 border border-gray-700 rounded-xl shadow-sm bg-black/40 text-sm font-medium text-white hover:bg-black/60 hover:border-orange-400/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-tight"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                {t('auth.continueWithGoogle')}
              </button>
            </div>
          </div>
        </div>

        {/* Sign In Link */}
        <div className="text-center mt-6">
          <p className="text-gray-400 uppercase tracking-tight">
            {t('auth.alreadyHaveAccount')}{' '}
            <Link href="/auth/signin" className="font-semibold text-orange-400 hover:text-orange-500 transition-colors">
              {t('auth.signIn')}
            </Link>
          </p>
        </div>
        </div>
      </div>
    </main>
  );
}
