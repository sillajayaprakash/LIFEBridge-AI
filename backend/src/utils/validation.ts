import { z } from 'zod';

export const createIncidentSchema = z.object({
  category: z.enum([
    'Flood Emergency',
    'Fire & Electrical',
    'Road & Structural',
    'Medical & Evacuation',
  ]),
  description: z.string().trim().min(5, 'Description must be at least 5 characters'),
  language: z.enum(['EN', 'HI']).default('EN'),
  location: z.string().trim().min(2, 'Location is required'),
  landmark: z.string().trim().nullable().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  urgency: z.enum(['CRITICAL', 'MODERATE', 'LOW']).optional(),
  title: z.string().trim().optional(),
});

export const geminiAnalysisSchema = z.object({
  category: z.string().min(1),
  urgency: z.enum(['CRITICAL', 'MODERATE', 'LOW']),
  confidence: z.number().min(0).max(1),
  summary: z.string().min(1),
  language_detected: z.string().min(1),
  location: z.object({
    reported_location: z.string().nullable(),
    coordinates: z
      .object({
        lat: z.number(),
        lng: z.number(),
      })
      .nullable(),
    verified: z.boolean(),
  }),
  affected_people: z.object({
    reported_count: z.number().int().nonnegative().nullable(),
    estimated_count: z.number().int().nonnegative().nullable(),
    vulnerable_groups: z.array(z.string()),
  }),
  hazards: z.array(
    z.object({
      name: z.string().min(1),
      evidence: z.string().min(1),
      severity: z.enum(['HIGH', 'MEDIUM', 'LOW']),
    })
  ),
  evidence_summary: z.object({
    text_analyzed: z.boolean(),
    images_analyzed: z.boolean(),
    audio_analyzed: z.boolean(),
    observations: z.array(z.string()),
  }),
  missing_information: z.array(z.string()),
  recommended_actions: z.array(
    z.object({
      action: z.string().min(1),
      priority: z.enum(['IMMEDIATE', 'HIGH', 'MODERATE']),
      reason: z.string().min(1),
    })
  ),
  actions_to_avoid: z.array(z.string()),
  uncertainties: z.array(z.string()),
  disclaimer: z.string().min(1),
});


export const updateIncidentSchema = z.object({
  category: z
    .enum([
      'Flood Emergency',
      'Fire & Electrical',
      'Road & Structural',
      'Medical & Evacuation',
    ])
    .optional(),
  description: z.string().trim().min(5).optional(),
  language: z.enum(['EN', 'HI']).optional(),
  location: z.string().trim().min(2).optional(),
  urgency: z.enum(['CRITICAL', 'MODERATE', 'LOW']).optional(),
  status: z
    .enum([
      'Active Response',
      'Dispatched',
      'Pending Review',
      'Verified Closed',
      'Resolved',
    ])
    .optional(),
  title: z.string().trim().optional(),
  actionPlan: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        section: z.enum(['IMMEDIATE', 'NEXT_STEPS', 'AVOID']),
        tag: z.enum(['IMMEDIATE', 'SAFETY', 'HIGH', 'COORDINATION', 'AVOID']),
        completed: z.boolean(),
      })
    )
    .optional(),
});

