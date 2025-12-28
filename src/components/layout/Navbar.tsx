'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Button from '../ui/Button';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import type { User } from '@supabase/supabase-js';
import LanguageSwitcherMinimal from '../ui/LanguageSwitcherMinimal';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Navbar() {
  const { t } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<{ name: string; avatar: string | null; role?: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setIsClient(true);

    const supabase = createClient();

    // Get initial user
    const getUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);

        if (user) {
          // Fetch user profile with role
          const { data: profile } = await supabase
            .from('users')
            .select('name, avatar, role')
            .eq('id', user.id)
            .single();

          setUserProfile(profile);
        }
      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        setIsLoading(false);
      }
    };

    getUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        setUserProfile(null);
      } else {
        // Fetch profile with role when user signs in
        supabase
          .from('users')
          .select('name, avatar, role')
          .eq('id', session.user.id)
          .single()
          .then(({ data }) => setUserProfile(data));
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const isActive = (path: string) => {
    if (!isClient) return false;
    if (path === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(path);
  };

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        toast.error(t('auth.signOutError'));
        return;
      }

      toast.success(t('auth.signOutSuccess'));
      router.push('/');
    } catch (error) {
      toast.error(t('auth.signOutError'));
    }
  };

  const getUserInitials = () => {
    if (userProfile?.name) {
      return userProfile.name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return user?.email?.[0].toUpperCase() ?? '?';
  };

  const isHomePage = pathname === '/';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all ${isHomePage
        ? 'bg-transparent border-transparent'
        : 'bg-background border-b border-border'
      }`}>
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center hover:opacity-70 transition-opacity">
              <span className={`text-lg font-semibold ${isHomePage ? 'text-white' : 'text-foreground'
                }`}>Duelicious</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="flex items-center space-x-1">
              <Link
                href="/contests"
                className={`px-3 py-2 text-sm font-medium transition-colors ${isActive('/contests')
                    ? isHomePage
                      ? 'text-white border-b-2 border-white'
                      : 'text-accent border-b-2 border-accent'
                    : isHomePage
                      ? 'text-gray-300 hover:text-white'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                {t('common.browseContests')}
              </Link>
              <Link
                href="/how-it-works"
                className={`px-3 py-2 text-sm font-medium transition-colors ${isActive('/how-it-works')
                    ? isHomePage
                      ? 'text-white border-b-2 border-white'
                      : 'text-accent border-b-2 border-accent'
                    : isHomePage
                      ? 'text-gray-300 hover:text-white'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                {t('common.howItWorks')}
              </Link>
              <Link
                href="/tips"
                className={`px-3 py-2 text-sm font-medium transition-colors ${isActive('/tips')
                    ? isHomePage
                      ? 'text-white border-b-2 border-white'
                      : 'text-accent border-b-2 border-accent'
                    : isHomePage
                      ? 'text-gray-300 hover:text-white'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                {t('common.tips')}
              </Link>
              <Link
                href="/contact"
                className={`px-3 py-2 text-sm font-medium transition-colors ${isActive('/contact')
                    ? isHomePage
                      ? 'text-white border-b-2 border-white'
                      : 'text-accent border-b-2 border-accent'
                    : isHomePage
                      ? 'text-gray-300 hover:text-white'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                {t('common.contact')}
              </Link>
              {user && (
                <>
                  <Link
                    href="/add-contest"
                    className={`px-3 py-2 text-sm font-medium transition-colors ${isActive('/add-contest')
                        ? isHomePage
                          ? 'text-white border-b-2 border-white'
                          : 'text-accent border-b-2 border-accent'
                        : isHomePage
                          ? 'text-gray-300 hover:text-white'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    {t('common.shareChallenge')}
                  </Link>
                  <Link
                    href="/my-contests"
                    className={`px-3 py-2 text-sm font-medium transition-colors ${isActive('/my-contests')
                        ? isHomePage
                          ? 'text-white border-b-2 border-white'
                          : 'text-accent border-b-2 border-accent'
                        : isHomePage
                          ? 'text-gray-300 hover:text-white'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    {t('common.myContests')}
                  </Link>
                  <Link
                    href="/my-submissions"
                    className={`px-3 py-2 text-sm font-medium transition-colors ${isActive('/my-submissions')
                        ? isHomePage
                          ? 'text-white border-b-2 border-white'
                          : 'text-accent border-b-2 border-accent'
                        : isHomePage
                          ? 'text-gray-300 hover:text-white'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    {t('common.mySubmissions')}
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center space-x-4">
            <LanguageSwitcherMinimal />
            {isLoading ? (
              <div className="w-8 h-8 animate-pulse bg-muted rounded-full" />
            ) : user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2 focus:outline-none hover:opacity-70 transition-opacity"
                >
                  {userProfile?.avatar ? (
                    <img
                      src={userProfile.avatar}
                      alt={userProfile.name}
                      className="w-8 h-8 rounded-full border border-border"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center text-xs font-medium border border-border">
                      {getUserInitials()}
                    </div>
                  )}
                </button>

                {/* User Dropdown */}
                {isUserMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setIsUserMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-background rounded border border-border shadow-md py-1 z-20">
                      <div className="px-4 py-2 border-b border-border">
                        <p className="text-sm font-medium text-foreground">
                          {userProfile?.name || 'User'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {user.email}
                        </p>
                      </div>
                      <Link
                        href="/profile"
                        className="block px-4 py-2 text-sm text-foreground hover:bg-muted"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        {t('common.myProfile')}
                      </Link>
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          handleSignOut();
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-muted"
                      >
                        {t('common.signOut')}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link href="/auth/signin">
                <button className={`text-sm font-medium transition-colors ${isHomePage
                    ? 'text-gray-300 hover:text-white'
                    : 'text-muted-foreground hover:text-foreground'
                  }`}>
                  {t('common.signIn')}
                </button>
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-2">
            <LanguageSwitcherMinimal />
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`p-2 transition-colors ${isHomePage
                  ? 'text-gray-300 hover:text-white'
                  : 'text-muted-foreground hover:text-foreground'
                }`}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMenuOpen && (
          <div className={`md:hidden ${isHomePage
              ? 'border-t border-gray-700 bg-black/80 backdrop-blur-sm'
              : 'border-t border-border'
            }`}>
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link
                href="/contests"
                className={`block px-3 py-2 text-sm font-medium ${isActive('/contests')
                    ? isHomePage ? 'text-white' : 'text-accent'
                    : isHomePage ? 'text-gray-300 hover:text-white' : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                {t('common.browseContests')}
              </Link>
              <Link
                href="/how-it-works"
                className={`block px-3 py-2 text-sm font-medium ${isActive('/how-it-works')
                    ? isHomePage ? 'text-white' : 'text-accent'
                    : isHomePage ? 'text-gray-300 hover:text-white' : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                {t('common.howItWorks')}
              </Link>
              <Link
                href="/tips"
                className={`block px-3 py-2 text-sm font-medium ${isActive('/tips')
                    ? isHomePage ? 'text-white' : 'text-accent'
                    : isHomePage ? 'text-gray-300 hover:text-white' : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                {t('common.tips')}
              </Link>
              <Link
                href="/contact"
                className={`block px-3 py-2 text-sm font-medium ${isActive('/contact')
                    ? isHomePage ? 'text-white' : 'text-accent'
                    : isHomePage ? 'text-gray-300 hover:text-white' : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                {t('common.contact')}
              </Link>
              {user && (
                <>
                  <Link
                    href="/add-contest"
                    className={`block px-3 py-2 text-sm font-medium ${isActive('/add-contest')
                        ? 'text-accent'
                        : 'text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    {t('common.shareChallenge')}
                  </Link>
                  <Link
                    href="/my-contests"
                    className={`block px-3 py-2 text-sm font-medium ${isActive('/my-contests')
                        ? 'text-accent'
                        : 'text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    {t('common.myContests')}
                  </Link>
                  <Link
                    href="/my-submissions"
                    className={`block px-3 py-2 text-sm font-medium ${isActive('/my-submissions')
                        ? 'text-accent'
                        : 'text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    {t('common.mySubmissions')}
                  </Link>
                </>
              )}

              <div className="pt-4 pb-3 border-t border-border">
                {user ? (
                  <>
                    <div className="flex items-center px-3 mb-3">
                      {userProfile?.avatar ? (
                        <img
                          src={userProfile.avatar}
                          alt={userProfile.name}
                          className="w-10 h-10 rounded-full border border-border"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center text-sm font-medium border border-border">
                          {getUserInitials()}
                        </div>
                      )}
                      <div className="ml-3">
                        <p className="text-sm font-medium text-foreground">
                          {userProfile?.name || 'User'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <Link href="/profile" className="block px-3 py-2 text-sm font-medium text-foreground hover:text-accent">
                      {t('common.myProfile')}
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="block w-full text-left px-3 py-2 text-sm font-medium text-red-600 hover:text-red-700"
                    >
                      {t('common.signOut')}
                    </button>
                  </>
                ) : (
                  <Link href="/auth/signin" className="block px-3 py-2 text-sm font-medium text-foreground hover:text-accent">
                    {t('common.signIn')}
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
