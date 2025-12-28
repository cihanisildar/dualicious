'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import PageBackground from '@/components/ui/PageBackground';
import { signInWithCredentials, signInWithGoogle } from '@/app/actions/auth';
import toast from 'react-hot-toast';
import { signInSchema, type SignInFormData } from '@/lib/validations/auth';
import { useLanguage } from '@/contexts/LanguageContext';

export default function SignInPage() {
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);
  
  const form = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const { register, handleSubmit, formState: { errors } } = form;

  const onSubmit = async (data: SignInFormData) => {
    setIsLoading(true);

    try {
      const result = await signInWithCredentials(data.email, data.password);
      
      if (result?.error) {
        toast.error(result.error);
        setIsLoading(false);
      } else {
        toast.success('Successfully signed in!');
        // Redirect happens in server action
      }
    } catch (error) {
      console.error('Sign in error:', error);
      toast.error('An unexpected error occurred');
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      const result = await signInWithGoogle();
      
      if (result?.error) {
        toast.error(result.error);
        setIsLoading(false);
      }
      // Redirect happens automatically
    } catch (error) {
      console.error('Google sign in error:', error);
      toast.error('Failed to sign in with Google');
      setIsLoading(false);
    }
  };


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
            <h2 className="text-3xl md:text-4xl font-bold text-orange-400 mb-2 uppercase tracking-tight font-barlow">{t('auth.welcomeBack')}</h2>
            <p className="text-gray-400 uppercase tracking-tight">{t('auth.signInDesc')}</p>
          </div>

          {/* Sign In Form */}
          <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-800 hover:border-orange-400/30 transition-all duration-300">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                {t('auth.emailAddress')}
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register('email')}
                className={`w-full px-4 py-3 rounded-xl border text-white placeholder-gray-500 ${
                  errors.email ? 'border-red-400 bg-red-900/20' : 'border-gray-700 bg-black/40 hover:border-orange-400/30'
                } focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all`}
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                  <span>⚠️</span> {errors.email.message}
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
                type="password"
                autoComplete="current-password"
                {...register('password')}
                className={`w-full px-4 py-3 rounded-xl border text-white placeholder-gray-500 ${
                  errors.password ? 'border-red-400 bg-red-900/20' : 'border-gray-700 bg-black/40 hover:border-orange-400/30'
                } focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all`}
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                  <span>⚠️</span> {errors.password.message}
                </p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="rememberMe"
                  name="rememberMe"
                  type="checkbox"
                  className="h-4 w-4 text-orange-400 focus:ring-orange-400 border-gray-700 bg-black/40 rounded cursor-pointer"
                />
                <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-400 cursor-pointer uppercase tracking-tight">
                  {t('auth.rememberMe')}
                </label>
              </div>
              <Link href="/auth/forgot-password" className="text-sm font-medium text-orange-400 hover:text-orange-500 transition-colors uppercase tracking-tight">
                {t('auth.forgotPassword')}
              </Link>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full py-3 text-base font-semibold"
              loading={isLoading}
              loadingText={t('common.signingIn')}
            >
              {t('common.signIn')}
            </Button>
          </form>

          {/* Divider */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-black/40 text-gray-400 uppercase tracking-tight">{t('auth.continueWith')}</span>
              </div>
            </div>

            {/* Social Sign In */}
            <div className="mt-6">
              <button
                type="button"
                onClick={handleGoogleSignIn}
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

          {/* Sign Up Link */}
          <div className="text-center mt-6">
            <p className="text-gray-400 uppercase tracking-tight">
              {t('auth.dontHaveAccount')}{' '}
              <Link href="/auth/signup" className="font-semibold text-orange-400 hover:text-orange-500 transition-colors">
                {t('auth.signUpForFree')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
