'use client';

import { useLanguage } from '@/contexts/LanguageContext';

export default function ContactInfo() {
  const { t } = useLanguage();
  
  return (
    <div className="space-y-8">
      {/* Contact Methods */}
      <div className="bg-black/40 backdrop-blur-sm p-8 rounded-2xl shadow-2xl border border-gray-800 hover:shadow-3xl hover:border-orange-400/30 transition-all duration-300">
        <h3 className="text-2xl font-bold text-white mb-6 uppercase tracking-tight">
          {t('contact.contactInfo')}
        </h3>
        <div className="space-y-6">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 w-12 h-12 bg-orange-400/20 border border-orange-400/30 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-1 uppercase tracking-tight">Email</h4>
              <a href="mailto:hello@duelicious.com" className="text-orange-400 hover:text-orange-500 transition-colors font-medium">
                hello@duelicious.com
              </a>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 w-12 h-12 bg-orange-400/20 border border-orange-400/30 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-1 uppercase tracking-tight">{t('contact.responseTime')}</h4>
              <p className="text-gray-400">{t('contact.responseTimeDesc')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="bg-black/40 backdrop-blur-sm p-8 rounded-2xl shadow-2xl border border-gray-800 hover:shadow-3xl hover:border-orange-400/30 transition-all duration-300">
        <h3 className="text-2xl font-bold text-white mb-6 uppercase tracking-tight">
          {t('contact.commonQuestions')}
        </h3>
        <div className="space-y-6">
          <div className="border-l-4 border-orange-400/30 pl-4 hover:border-orange-400 transition-colors">
            <h4 className="font-semibold text-white mb-2 uppercase tracking-tight">{t('contact.faq1Question')}</h4>
            <p className="text-gray-400 leading-relaxed">{t('contact.faq1Answer')}</p>
          </div>

          <div className="border-l-4 border-orange-400/30 pl-4 hover:border-orange-400 transition-colors">
            <h4 className="font-semibold text-white mb-2 uppercase tracking-tight">{t('contact.faq2Question')}</h4>
            <p className="text-gray-400 leading-relaxed">{t('contact.faq2Answer')}</p>
          </div>

          <div className="border-l-4 border-orange-400/30 pl-4 hover:border-orange-400 transition-colors">
            <h4 className="font-semibold text-white mb-2 uppercase tracking-tight">{t('contact.faq3Question')}</h4>
            <p className="text-gray-400 leading-relaxed">{t('contact.faq3Answer')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
