'use client';

import { useState } from 'react';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { useToast } from '@/hooks/useToast';
import { useLanguage } from '@/contexts/LanguageContext';
import { DarkSelect, DarkSelectItem } from '@/components/ui/DarkSelect';

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  inquiryType: 'general' | 'support' | 'partnership' | 'feature' | 'bug';
}

export default function ContactForm() {
  const { t } = useLanguage();
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
    inquiryType: 'general'
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { success, error, loading, dismiss } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name as keyof FormData]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.message.trim()) newErrors.message = 'Message is required';
    else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters long';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      error('Please fill in all required fields correctly');
      return;
    }

    setIsSubmitting(true);
    const loadingToastId = loading(t('common.sendingMessage'));

    try {
      // TODO: Implement actual submission logic
      console.log('Submitting contact form:', formData);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Dismiss loading toast
      dismiss(loadingToastId);

      // Reset form on success
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        inquiryType: 'general'
      });

      success('🎉 Message sent successfully! We&apos;ll get back to you within 24 hours.');
    } catch (err) {
      console.error('Error sending message:', err);
      dismiss(loadingToastId);
      error('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-800 p-8 hover:shadow-3xl hover:border-orange-400/30 transition-all duration-300">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight">
          {t('contact.sendMessage')}
        </h2>
        <p className="text-gray-400 leading-relaxed">
          {t('contact.formDescription')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name and Email Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
             <label htmlFor="name" className="block text-sm font-medium text-white mb-2 uppercase tracking-tight">
               {t('contact.fullName')} *
             </label>
             <input
               type="text"
               id="name"
               name="name"
               value={formData.name}
               onChange={handleInputChange}
               className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${
                 errors.name ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
               }`}
               placeholder="Your full name"
             />
            {errors.name && <p className="mt-2 text-sm text-red-400">{errors.name}</p>}
          </div>

          <div>
             <label htmlFor="email" className="block text-sm font-medium text-white mb-2 uppercase tracking-tight">
               {t('contact.emailAddress')} *
             </label>
             <input
               type="email"
               id="email"
               name="email"
               value={formData.email}
               onChange={handleInputChange}
               className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${
                 errors.email ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
               }`}
               placeholder="your.email@example.com"
             />
            {errors.email && <p className="mt-2 text-sm text-red-400">{errors.email}</p>}
          </div>
        </div>

        {/* Inquiry Type and Subject Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
             <label htmlFor="inquiryType" className="block text-sm font-medium text-white mb-2 uppercase tracking-tight">
               {t('contact.inquiryType')}
             </label>
             <DarkSelect
               value={formData.inquiryType}
               onValueChange={(value) => handleInputChange({ target: { name: 'inquiryType', value } } as any)}
               placeholder={t('contact.inquiryType')}
               className="w-full"
             >
              <DarkSelectItem value="general">{t('contact.inquiryGeneral')}</DarkSelectItem>
              <DarkSelectItem value="support">{t('contact.inquirySupport')}</DarkSelectItem>
              <DarkSelectItem value="partnership">{t('contact.inquiryPartnership')}</DarkSelectItem>
              <DarkSelectItem value="feature">{t('contact.inquiryFeature')}</DarkSelectItem>
              <DarkSelectItem value="bug">{t('contact.inquiryBug')}</DarkSelectItem>
            </DarkSelect>
          </div>

          <div>
             <label htmlFor="subject" className="block text-sm font-medium text-white mb-2 uppercase tracking-tight">
               {t('contact.subject')} *
             </label>
             <input
               type="text"
               id="subject"
               name="subject"
               value={formData.subject}
               onChange={handleInputChange}
               className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${
                 errors.subject ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
               }`}
               placeholder="What&apos;s this about?"
             />
            {errors.subject && <p className="mt-2 text-sm text-red-400">{errors.subject}</p>}
          </div>
        </div>

        {/* Message */}
        <div>
           <label htmlFor="message" className="block text-sm font-medium text-white mb-2 uppercase tracking-tight">
             {t('contact.messageField')} *
           </label>
           <textarea
             id="message"
             name="message"
             value={formData.message}
             onChange={handleInputChange}
             rows={6}
             className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 resize-none ${
               errors.message ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
             }`}
             placeholder="Tell us more about your inquiry..."
           />
           {errors.message && <p className="mt-2 text-sm text-red-400">{errors.message}</p>}
           <p className="mt-2 text-sm text-gray-400">
             {formData.message.length}/500 characters
           </p>
        </div>

        {/* Submit Button */}
        <div className="pt-6">
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            className="w-full md:w-auto min-w-[200px] h-12 px-8 font-medium"
          >
            {isSubmitting ? t('contact.sending') : t('contact.send')}
          </Button>
        </div>
      </form>
    </div>
  );
}
