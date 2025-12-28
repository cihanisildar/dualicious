'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PageLoading } from '@/components/ui/Loading';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AddContestPage() {
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    // Redirect to step 1
    router.push('/add-contest/step-1');
  }, [router]);

  return <PageLoading text={t('common.redirectingToContestCreation')} />;
}
