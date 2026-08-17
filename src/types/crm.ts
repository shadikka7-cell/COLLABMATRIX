export type LeadPriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Discovery Call' | 'Growth Audit' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost';
export type TaskStatus = 'Pending' | 'Completed' | 'Cancelled';
export type AuditStatus = 'Draft' | 'In Progress' | 'Completed' | 'Presented';
export type ProposalStatus = 'Draft' | 'Internal Review' | 'Ready' | 'Sent' | 'Accepted' | 'Rejected' | 'Expired';

export interface Lead {
  id: string;
  businessName: string;
  contactName: string;
  email?: string;
  phone: string;
  whatsapp?: string;
  website?: string;
  instagram?: string;
  facebook?: string;
  businessType: string;
  location: string;
  source: string;
  originalSource: string;
  latestSource: string;
  campaignSource?: string;
  marketingObjective?: string;
  estimatedBudget?: string;
  assignedTo?: string;
  status: LeadStatus;
  priority: LeadPriority;
  nextFollowUpAt?: number;
  lastContactedAt?: number;
  createdAt: number;
  updatedAt: number;
  convertedAt?: number;
  lostReason?: string;
  notes?: string;
}

export interface CRMActivity {
  id: string;
  leadId: string;
  actorId: string;
  type: string;
  title: string;
  description: string;
  metadata?: any;
  createdAt: number;
}

export interface CRMTask {
  id: string;
  leadId?: string;
  title: string;
  description?: string;
  assignedTo?: string;
  dueDate: number;
  dueTime?: string;
  priority: LeadPriority;
  status: TaskStatus;
  createdAt: number;
  updatedAt: number;
}

export interface GrowthAudit {
  id: string;
  leadId?: string;
  businessId?: string;
  createdBy: string;
  status: AuditStatus;
  overallScore: number;
  socialScore: number;
  seoScore: number;
  localSeoScore: number;
  websiteScore: number;
  aiVisibilityScore: number;
  influencerPotentialScore: number;
  paidAdsScore: number;
  contentScore: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Proposal {
  id: string;
  leadId?: string;
  businessId?: string;
  createdBy: string;
  title: string;
  objective?: string;
  problem?: string;
  recommendedStrategy?: string;
  services: string[];
  deliverables?: string;
  duration?: string;
  investment?: string;
  terms?: string;
  notes?: string;
  status: ProposalStatus;
  createdAt: number;
  updatedAt: number;
}

export interface CRMDashboardMetrics {
  totalLeads: number;
  newLeads: number;
  qualifiedLeads: number;
  openOpportunities: number;
  discoveryCalls: number;
  growthAudits: number;
  proposalsSent: number;
  wonDeals: number;
  lostDeals: number;
  conversionRate: number;
  averageEstimatedBudget?: number;
  pipelineValue?: number;
}
