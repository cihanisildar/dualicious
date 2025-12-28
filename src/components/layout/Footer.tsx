'use client';

import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { name: t('common.browseContests'), href: '/contests' },
      { name: t('common.howItWorks'), href: '/how-it-works' },
      { name: t('common.addYourChallenge'), href: '/add-contest' },
    ],
    support: [
      { name: t('common.contact'), href: '/contact' },
      { name: t('footer.helpCenter'), href: '#' },
      { name: t('footer.bugReports'), href: '#' },
    ],
    company: [
      { name: t('footer.about'), href: '#' },
      { name: t('footer.privacy'), href: '#' },
      { name: t('footer.terms'), href: '#' },
    ],
  };

  return (
    <footer className="relative bg-black/80 backdrop-blur-sm border-t border-gray-800 mt-auto" style={{ fontFamily: 'var(--font-barlow-condensed), sans-serif' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-block mb-4">
              <span className="text-2xl font-bold text-white uppercase tracking-tight">Duelicious</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed">
              {t('footer.description')}
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              {t('footer.product')}
            </h3>
            <ul className="space-y-2">
              {footerLinks.product.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-orange-400 transition-colors text-sm uppercase tracking-tight"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              {t('footer.support')}
            </h3>
            <ul className="space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-orange-400 transition-colors text-sm uppercase tracking-tight"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              {t('footer.company')}
            </h3>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-orange-400 transition-colors text-sm uppercase tracking-tight"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm uppercase tracking-tight">
              © {currentYear} Duelicious. {t('footer.rightsReserved')}
            </p>
            <div className="flex space-x-6">
              <Link href="#" className="text-gray-400 hover:text-orange-400 text-sm transition-colors uppercase tracking-tight">
                {t('footer.privacy')}
              </Link>
              <Link href="#" className="text-gray-400 hover:text-orange-400 text-sm transition-colors uppercase tracking-tight">
                {t('footer.terms')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
