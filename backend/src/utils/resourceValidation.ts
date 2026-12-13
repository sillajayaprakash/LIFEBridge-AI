import { z } from 'zod';

const RESOURCE_CATEGORIES = [
  'Hospital',
  'Ambulance',
  'Fire and Rescue',
  'Police',
  'Disaster Management',
  'Shelter',
  'Food and Water',
  'NGO and Relief Center',
  'Other Emergency Support',
] as const;

const VERIFICATION_STATUSES = [
  'VERIFIED_OFFICIAL',
  'UNVERIFIED',
  'PENDING_VERIFICATION',
  'REJECTED',
] as const;

const AVAILABILITY_STATUSES = [
  'AVAILABLE',
  'LIMITED',
  'UNCONFIRMED',
  'UNAVAILABLE',
] as const;

export const createResourceSchema = z.object({
  name: z.string().trim().min(2, 'Resource name is required'),
  category: z.enum(RESOURCE_CATEGORIES),
  description: z.string().trim().default(''),
  address: z.string().trim().min(2, 'Address is required'),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  phone: z.string().trim().nullable().optional(),
  officialWebsite: z.string().url().nullable().optional(),
  sourceUrl: z.string().url().nullable().optional(),
  verificationStatus: z.enum(VERIFICATION_STATUSES).default('PENDING_VERIFICATION'),
  lastVerifiedAt: z.string().nullable().optional(),
  availabilityStatus: z.enum(AVAILABILITY_STATUSES).default('UNCONFIRMED'),
  notes: z.string().trim().nullable().optional(),
});

export const updateResourceSchema = createResourceSchema.partial();

export const associateResourceSchema = z.object({
  resourceId: z.string().trim().min(1, 'resourceId is required'),
});

export const verifyResourceSchema = z
  .object({
    verificationStatus: z.enum(['VERIFIED_OFFICIAL', 'REJECTED']),
    sourceUrl: z.string().url('Valid official source URL is required').optional(),
    notes: z.string().trim().nullable().optional(),
  })
  .refine(
    (d) => d.verificationStatus !== 'VERIFIED_OFFICIAL' || Boolean(d.sourceUrl),
    {
      message: 'An official source URL is required to mark a resource VERIFIED_OFFICIAL.',
      path: ['sourceUrl'],
    }
  );
