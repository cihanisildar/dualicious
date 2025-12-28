'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlertTriangle, Flag, X } from 'lucide-react'
import { submitReport } from '@/app/actions/reporting'
import { useToast } from '@/hooks/useToast'
import { useLanguage } from '@/contexts/LanguageContext'
import Button from './Button'

interface ReportButtonProps {
  challengeId?: string
  reviewId?: string
  attemptId?: string
  contentType: 'challenge' | 'review' | 'attempt'
  className?: string
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  iconOnly?: boolean
}

const REPORT_TYPES = [
  { value: 'spam', label: 'common.reportTypes.spam', description: 'common.reportTypes.spamDesc' },
  { value: 'inappropriate', label: 'common.reportTypes.inappropriate', description: 'common.reportTypes.inappropriateDesc' },
  { value: 'dangerous', label: 'common.reportTypes.dangerous', description: 'common.reportTypes.dangerousDesc' },
  { value: 'fake', label: 'common.reportTypes.fake', description: 'common.reportTypes.fakeDesc' },
  { value: 'duplicate', label: 'common.reportTypes.duplicate', description: 'common.reportTypes.duplicateDesc' },
  { value: 'other', label: 'common.reportTypes.other', description: 'common.reportTypes.otherDesc' },
]

export default function ReportButton({ 
  challengeId, 
  reviewId, 
  attemptId,
  contentType, 
  className,
  variant = 'outline',
  size = 'sm',
  iconOnly = false
}: ReportButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [reportType, setReportType] = useState('')
  const [reason, setReason] = useState('')
  const { success, error } = useToast()
  const { t } = useLanguage()

  const handleSubmit = async () => {
    if (!reportType || !reason.trim()) {
      error(t('common.selectReason'))
      return
    }

    if (reason.trim().length < 10) {
      error(t('common.reasonTooShort'))
      return
    }

    setIsSubmitting(true)
    try {
      const result = await submitReport({
        challengeId,
        reviewId,
        attemptId,
        reportType: reportType as 'spam' | 'inappropriate' | 'dangerous' | 'fake' | 'duplicate' | 'other',
        reason: reason.trim(),
      })

      if (result.success) {
        success(t('common.reportSubmitted'))
        setIsOpen(false)
        setReportType('')
        setReason('')
      } else {
        error(result.error || t('common.reportFailed'))
      }
    } catch {
      error(t('common.reportFailed'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setIsOpen(false)
    setReportType('')
    setReason('')
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant={variant}
          size={size}
          className={`flex items-center ${iconOnly ? 'justify-center p-2' : 'gap-2'} ${className}`}
          title={t('common.report')}
        >
          <Flag className={iconOnly ? "h-4 w-4" : "h-4 w-4"} />
          {!iconOnly && t('common.report')}
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-lg z-[100]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            {contentType === 'challenge' 
              ? t('common.reportContest') 
              : contentType === 'review' 
                ? t('common.reportReview') 
                : t('common.reportComment')}
          </DialogTitle>
          <DialogDescription>
            {t('common.reportDescription')}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          <div>
            <label htmlFor="report-type" className="text-sm font-medium">
              {t('common.reportType')}
            </label>
            <select
              id="report-type"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              <option value="">{t('common.selectReason')}</option>
              {REPORT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {t(type.label)} - {t(type.description)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="reason" className="text-sm font-medium">
              {t('common.detailedReason')}
            </label>
            <Textarea
              id="reason"
              placeholder={t('common.reasonPlaceholder')}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1"
              rows={4}
            />
            <div className="text-xs text-gray-500 mt-1">
              {reason.length}/10 {t('common.charactersMinimum')}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            {t('common.cancel')}
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={isSubmitting || !reportType || reason.trim().length < 10}
            loading={isSubmitting}
            loadingText={t('common.submitting')}
          >
            {t('common.submitReport')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
