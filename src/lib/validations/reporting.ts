/**
 * Validation schemas for reporting system
 */

import { z } from 'zod'

// Report types enum
export const ReportTypeSchema = z.enum([
  'spam',
  'inappropriate',
  'dangerous',
  'fake',
  'duplicate',
  'other',
])

// Report submission schema
export const reportSubmissionSchema = z.object({
  challengeId: z.string().uuid().optional(),
  reviewId: z.string().uuid().optional(),
  reportType: ReportTypeSchema,
  reason: z.string().min(10, 'Please provide a detailed reason (at least 10 characters)').max(1000),
}).refine(
  (data) => data.challengeId || data.reviewId,
  {
    message: 'Either challengeId or reviewId must be provided',
  }
).refine(
  (data) => !(data.challengeId && data.reviewId),
  {
    message: 'Cannot report both challenge and review at the same time',
  }
)

// Appeal submission schema
export const appealSubmissionSchema = z.object({
  challengeId: z.string().uuid().optional(),
  reviewId: z.string().uuid().optional(),
  reason: z.string().min(20, 'Please provide a detailed explanation (at least 20 characters)').max(2000),
  evidence: z.string().max(5000).optional(),
}).refine(
  (data) => data.challengeId || data.reviewId,
  {
    message: 'Either challengeId or reviewId must be provided',
  }
).refine(
  (data) => !(data.challengeId && data.reviewId),
  {
    message: 'Cannot appeal both challenge and review at the same time',
  }
)

// Admin moderation action schema
export const moderationActionSchema = z.object({
  challengeId: z.string().uuid().optional(),
  reviewId: z.string().uuid().optional(),
  action: z.enum(['approve', 'reject', 'remove', 'restore']),
  reason: z.string().max(1000).optional(),
  reportIds: z.array(z.string().uuid()).optional(),
}).refine(
  (data) => data.challengeId || data.reviewId,
  {
    message: 'Either challengeId or reviewId must be provided',
  }
)

// Type exports
export type ReportSubmission = z.infer<typeof reportSubmissionSchema>
export type AppealSubmission = z.infer<typeof appealSubmissionSchema>
export type ModerationActionData = z.infer<typeof moderationActionSchema>
