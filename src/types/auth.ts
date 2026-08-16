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

export interface CreatorProfile {
  userId: string;
  name: string;
  email?: string;
  phone?: string;
  location?: string;
  primaryPlatform?: string;
  instagramUsername?: string;
  youtubeChannel?: string;
  niche?: string;
  followers?: string;
  languages?: string;
  portfolioUrl?: string;
  bio?: string;
  profileImage?: string;
  engagementRate?: string;
  creatorScore?: number | null;
  verificationStatus: VerificationStatus;
  availability?: string;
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
