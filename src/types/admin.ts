export interface ActivityLog {
  id: string;
  actorId: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  targetName: string;
  description: string;
  createdAt: number;
}

export interface PlatformSettings {
  companyName: string;
  tagline: string;
  currency: string;
  country: string;
  timezone: string;
  updatedAt?: number;
}
