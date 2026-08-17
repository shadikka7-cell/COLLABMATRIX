export interface CreatorRate {
  id?: string;
  creatorId: string;
  currency: string;
  instagramReel?: number;
  instagramStory?: number;
  instagramPost?: number;
  youtubeVideo?: number;
  youtubeShort?: number;
  ugcVideo?: number;
  eventAppearance?: number;
  bundleRate?: number;
  rateVisibility: 'Private' | 'Admin Only' | 'Negotiable' | 'Public';
  updatedAt: number;
}

export interface CreatorPortfolio {
  id?: string;
  creatorId: string;
  title: string;
  description?: string;
  contentType: string;
  platform: string;
  thumbnail?: string;
  contentUrl: string;
  brandOrCategory?: string;
  createdAt: number;
}

export interface CreatorPerformance {
  id?: string;
  creatorId: string;
  period: string;
  platform: string;
  followers?: number;
  engagementRate?: number;
  averageViews?: number;
  averageLikes?: number;
  averageComments?: number;
  averageShares?: number;
  reach?: number;
  impressions?: number;
  updatedAt: number;
}

export interface CreatorShortlist {
  id?: string;
  name: string;
  description?: string;
  createdBy: string;
  creatorIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface CreatorNote {
  id?: string;
  creatorId: string;
  createdBy: string;
  note: string;
  createdAt: number;
  updatedAt: number;
}
