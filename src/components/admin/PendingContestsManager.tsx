'use client'

import { useState } from 'react'
import Button from '../ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AlertCircle, CheckCircle, XCircle, Clock, User, Calendar, MapPin } from 'lucide-react'
import { approveContest, rejectContest } from '@/app/actions/moderation'
import { useToast } from '@/hooks/useToast'
import { useLanguage } from '@/contexts/LanguageContext'
import { formatDistanceToNow } from 'date-fns'

interface PendingContest {
  id: string
  title: string
  description: string
  image: string
  location: string
  created_at: string
  creator: {
    id: string
    name: string
    email: string
    avatar?: string
  }
}

interface PendingContestsManagerProps {
  initialContests: PendingContest[]
}

export default function PendingContestsManager({ initialContests }: PendingContestsManagerProps) {
  const { t } = useLanguage()
  const [contests, setContests] = useState<PendingContest[]>(initialContests)
  const [loading, setLoading] = useState(false)
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [selectedContest, setSelectedContest] = useState<PendingContest | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const { success, error } = useToast()

  const handleApprove = async (contestId: string) => {
    setLoading(true)
    try {
      const result = await approveContest(contestId, 'Contest approved for publication')
      
      if (result.success) {
        setContests(contests.filter(c => c.id !== contestId))
        success(t('admin.moderation.contestApprovedVisible'))
      } else {
        error(result.error || t('admin.moderation.failedToApprove'))
      }
    } catch {
      error('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async () => {
    if (!selectedContest) return
    
    setLoading(true)
    try {
      const result = await rejectContest(selectedContest.id, rejectionReason)
      
      if (result.success) {
        setContests(contests.filter(c => c.id !== selectedContest.id))
        setRejectDialogOpen(false)
        setSelectedContest(null)
        setRejectionReason('')
        success(t('admin.moderation.contestRejectedRemoved'))
      } else {
        error(result.error || t('admin.moderation.failedToReject'))
      }
    } catch {
      error('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const openRejectDialog = (contest: PendingContest) => {
    setSelectedContest(contest)
    setRejectionReason('')
    setRejectDialogOpen(true)
  }

  if (contests.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">{t('admin.moderation.noPendingContests')}</h3>
          <p className="text-muted-foreground text-center">
            {t('admin.moderation.allContestsReviewed')}
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t('admin.moderation.pendingContests')}</h2>
          <p className="text-muted-foreground">
            {contests.length} {contests.length === 1 ? t('admin.moderation.contest') : t('admin.moderation.contests')} {t('admin.moderation.awaitingApproval')}
          </p>
        </div>
        <Badge variant="secondary" className="flex items-center gap-2">
          <Clock className="h-4 w-4" />
          {contests.length} {t('admin.moderation.pending')}
        </Badge>
      </div>

      <div className="grid gap-6">
        {contests.map((contest) => (
          <Card key={contest.id} className="overflow-hidden">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-xl">{contest.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {contest.description}
                  </CardDescription>
                </div>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {t('admin.moderation.pending')}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {contest.image && (
                <div className="aspect-video w-full overflow-hidden rounded-lg bg-muted">
                  <img
                    src={contest.image}
                    alt={contest.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{t('admin.moderation.creator')}:</span>
                  <span>{contest.creator.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{t('admin.moderation.submitted')}:</span>
                  <span>{formatDistanceToNow(new Date(contest.created_at), { addSuffix: true })}</span>
                </div>
                {contest.location && (
                  <div className="flex items-center gap-2 md:col-span-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{t('admin.hiddenContent.location')}:</span>
                    <span>{contest.location}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button
                  onClick={() => handleApprove(contest.id)}
                  disabled={loading}
                  className="flex items-center gap-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => openRejectDialog(contest)}
                  disabled={loading}
                  className="flex items-center gap-2"
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Rejection Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Reject Contest
            </DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting &quot;{selectedContest?.title}&quot;. 
              This will help the creator understand what needs to be improved.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="rejection-reason" className="text-sm font-medium">
                Rejection Reason
              </label>
              <Textarea
                id="rejection-reason"
                placeholder="e.g., Contest description is too vague, inappropriate content, doesn't meet guidelines..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="mt-1"
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRejectDialogOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={loading || !rejectionReason.trim()}
            >
              {loading ? 'Rejecting...' : 'Reject Contest'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}



