export type ResourceCategory =
  | 'Hospital'
  | 'Ambulance'
  | 'Fire and Rescue'
  | 'Police'
  | 'Disaster Management'
  | 'Shelter'
  | 'Food and Water'
  | 'NGO and Relief Center'
  | 'Other Emergency Support';

export type VerificationStatus =
  | 'VERIFIED_OFFICIAL'
  | 'UNVERIFIED'
  | 'PENDING_VERIFICATION'
  | 'REJECTED';

export type AvailabilityStatus =
  | 'AVAILABLE'
  | 'LIMITED'
  | 'UNCONFIRMED'
  | 'UNAVAILABLE';

export interface ResourceRecord {
  id: string;
  name: string;
  category: ResourceCategory;
  description: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  officialWebsite: string | null;
  sourceUrl: string | null;
  verificationStatus: VerificationStatus;
  lastVerifiedAt: string | null;
  availabilityStatus: AvailabilityStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}
