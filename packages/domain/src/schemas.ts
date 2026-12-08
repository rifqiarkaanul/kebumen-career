import { z } from "zod";

export const ValidationStatusSchema = z.enum([
  "pending",
  "approved",
  "needs_review",
  "rejected",
  "duplicate",
]);

export const PublicationStatusSchema = z.enum([
  "unpublished",
  "published",
  "withdrawn",
]);

export const FreshnessStatusSchema = z.enum(["active", "unknown", "expired"]);

export const SlotKeySchema = z.enum(["morning", "evening"]);

export const ExtractedJobSchema = z.object({
  title: z.string().min(2).max(200).nullable(),
  companyName: z.string().min(2).max(160).nullable(),
  location: z.string().min(2).max(200).nullable(),
  district: z.string().max(100).nullable(),
  employmentType: z.string().max(60).nullable(),
  educationLevel: z.string().max(80).nullable(),
  salaryMin: z.number().int().nonnegative().nullable(),
  salaryMax: z.number().int().nonnegative().nullable(),
  currency: z.string().max(10).nullable(),
  deadlineLocalDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  applicationMethod: z.string().max(80).nullable(),
  applicationTarget: z.string().max(500).nullable(),
  summary: z.string().max(2000).nullable(),
  scamSignalsDetected: z.array(z.string()).default([]),
});

export type ExtractedJob = z.infer<typeof ExtractedJobSchema>;

export const PublicJobDtoSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().min(1),
  title: z.string().min(1),
  companyName: z.string().min(1),
  location: z.string().min(1),
  district: z.string().nullable(),
  employmentType: z.string().nullable(),
  educationLevel: z.string().nullable(),
  salaryMin: z.number().int().nonnegative().nullable(),
  salaryMax: z.number().int().nonnegative().nullable(),
  currency: z.string().nullable(),
  deadlineLocalDate: z.string().nullable(),
  sourceName: z.string().min(1),
  sourceUrl: z.string().url(),
  applicationMethod: z.string().min(1),
  applicationTarget: z.string().min(1),
  publishedAt: z.string(),
});

export type PublicJobDto = z.infer<typeof PublicJobDtoSchema>;

export const JobSubmissionSchema = z.object({
  companyName: z.string().min(2).max(160),
  employerContactPrivate: z.string().min(5).max(200),
  title: z.string().min(3).max(200),
  location: z.string().min(3).max(200),
  district: z.string().max(100).optional(),
  employmentType: z.string().max(60).optional(),
  educationLevel: z.string().max(80).optional(),
  salaryMin: z.number().int().nonnegative().nullable().optional(),
  salaryMax: z.number().int().nonnegative().nullable().optional(),
  description: z.string().min(20).max(5000),
  applicationMethod: z.string().min(2).max(80),
  applicationTarget: z.string().min(4).max(500),
  deadlineLocalDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  attestedAccurate: z.literal(true),
});

export type JobSubmissionInput = z.infer<typeof JobSubmissionSchema>;

export const JobReportSchema = z.object({
  jobId: z.string().uuid(),
  reason: z.enum([
    "expired",
    "wrong_details",
    "suspicious",
    "unauthorized_reuse",
    "other",
  ]),
  description: z.string().max(1000).optional(),
  reporterContactPrivate: z.string().max(200).optional(),
});

export type JobReportInput = z.infer<typeof JobReportSchema>;
