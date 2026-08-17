export type UserRole = 'super_admin' | 'admin' | 'business' | 'creator' | 'unassigned';
export type UserStatus = 'active' | 'inactive' | 'suspended' | 'pending_verification';
export type VerificationStatus = 'pending' | 'verified' | 'rejected';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  phone?: string | null;
  role: UserRole;
  status: UserStatus;
  photoURL?: string | null;
  createdAt: number;
  updatedAt: number;
  lastLoginAt: number;
  onboardingStatus: 'complete' | 'incomplete';
}

export interface BusinessProfile {
  userId: string;
  businessName: string;
  businessType?: string;
  ownerName?: string;
  phone?: string;
  email?: string;
  website?: string;
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  googleBusinessProfile?: string;
  location?: string;
  targetAudience?: string;
  marketingObjective?: string;
  monthlyBudget?: string;
  logoUrl?: string;
  createdAt: number;
  updatedAt: number;
}

export interface PlatformData {
  name: string;
  username: string;
  url: string;
  followers: number;
  engagementRate?: number;
  verified?: boolean;
  public?: boolean;
}

export interface CreatorProfile {
  userId: string;
  name: string;
  displayName?: string;
  email?: string;
  phone?: string;
  location?: string;
  city?: string;
  state?: string;
  country?: string;
  primaryPlatform?: string;
  platforms?: PlatformData[];
  instagramUsername?: string; // Legacy
  youtubeChannel?: string; // Legacy
  niche?: string; // Legacy
  niches?: string[];
  followers?: string | number; // String legacy, number new
  languages?: string | string[]; // String legacy, array new
  portfolioUrl?: string;
  bio?: string;
  profileImage?: string;
  coverImage?: string;
  engagementRate?: string | number; // String legacy, number new
  creatorScore?: number | null;
  audienceAgeRange?: string[];
  audienceGender?: string;
  audienceLocations?: string[];
  verificationStatus: VerificationStatus;
  verifiedBy?: string;
  verifiedAt?: number;
  verificationNotes?: string;
  availability?: 'Available' | 'Limited Availability' | 'Unavailable' | 'On Campaign' | 'Open for Opportunities' | string;
  accountStatus?: 'active' | 'inactive' | 'suspended';
  profileCompletion?: number;
  publicProfile?: boolean;
  collaborationPreferences?: string[];
  tags?: string[];
  createdAt: number;
  updatedAt: number;
}

export interface AdminProfile {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  role: 'super_admin' | 'admin';
  department?: string;
  permissions?: string[];
  createdAt: number;
  updatedAt: number;
}
