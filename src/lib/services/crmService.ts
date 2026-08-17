import { collection, doc, getDocs, getDoc, setDoc, updateDoc, query, where, orderBy, deleteDoc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Lead, CRMActivity, CRMTask, GrowthAudit, Proposal, CRMDashboardMetrics } from '../../types/crm';
import { BusinessProfile } from '../../types/auth';
import { logActivity } from './adminService';

export async function getLeads(): Promise<Lead[]> {
  const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Lead);
}

export async function getLead(id: string): Promise<Lead | null> {
  const snap = await getDoc(doc(db, 'leads', id));
  return snap.exists() ? (snap.data() as Lead) : null;
}

export async function createLead(lead: Partial<Lead>, actorId: string): Promise<string> {
  const id = 'lead_' + Date.now().toString();
  const newLead: Lead = {
    ...lead,
    id,
    originalSource: lead.source || 'Other',
    latestSource: lead.source || 'Other',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  } as Lead;
  
  await setDoc(doc(db, 'leads', id), newLead);
  
  await createCRMActivity({
    leadId: id,
    actorId,
    type: 'lead_created',
    title: 'Lead Created',
    description: `Lead created for ${lead.businessName}`,
  });
  
  return id;
}

export async function updateLead(id: string, updates: Partial<Lead>, actorId: string): Promise<void> {
  updates.updatedAt = Date.now();
  await updateDoc(doc(db, 'leads', id), updates);
}

export async function changeLeadStage(id: string, newStatus: string, actorId: string): Promise<void> {
  await updateDoc(doc(db, 'leads', id), { 
    status: newStatus,
    updatedAt: Date.now()
  });
  
  await createCRMActivity({
    leadId: id,
    actorId,
    type: 'stage_changed',
    title: 'Stage Changed',
    description: `Lead moved to ${newStatus}`,
  });
}

export async function checkDuplicateClient(lead: Lead): Promise<BusinessProfile | null> {
  const q = query(collection(db, 'businessProfiles'));
  const snapshot = await getDocs(q);
  const profiles = snapshot.docs.map(doc => doc.data() as BusinessProfile);
  
  for (const profile of profiles) {
    if (
      (lead.businessName && profile.businessName?.toLowerCase() === lead.businessName.toLowerCase()) ||
      (lead.email && profile.email?.toLowerCase() === lead.email.toLowerCase()) ||
      (lead.phone && profile.phone === lead.phone) ||
      (lead.website && profile.website?.toLowerCase() === lead.website.toLowerCase())
    ) {
      return profile;
    }
  }
  return null;
}

export async function convertLeadToClient(leadId: string, actorId: string, existingClientId?: string): Promise<string> {
  const lead = await getLead(leadId);
  if (!lead) throw new Error("Lead not found");

  const businessId = existingClientId || 'client_' + Date.now().toString();
  const batch = writeBatch(db);

  // Update lead
  const leadRef = doc(db, 'leads', leadId);
  batch.update(leadRef, {
    status: 'Won',
    convertedAt: Date.now(),
    updatedAt: Date.now()
  });

  if (!existingClientId) {
    // Create Business Profile
    const businessRef = doc(db, 'businessProfiles', businessId);
    const newProfile: BusinessProfile = {
      userId: businessId,
      businessName: lead.businessName,
      businessType: lead.businessType,
      ownerName: lead.contactName,
      phone: lead.phone,
      email: lead.email || '',
      website: lead.website,
      instagram: lead.instagram,
      facebook: lead.facebook,
      location: lead.location,
      marketingObjective: lead.marketingObjective,
      monthlyBudget: lead.estimatedBudget,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    batch.set(businessRef, newProfile);

    // Create User stub
    const userRef = doc(db, 'users', businessId);
    batch.set(userRef, {
      uid: businessId,
      email: lead.email || '',
      displayName: lead.businessName,
      role: 'business',
      status: 'active',
      onboardingStatus: 'incomplete',
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
  }

  await batch.commit();

  await createCRMActivity({
    leadId,
    actorId,
    type: 'lead_won',
    title: 'Lead Converted',
    description: `Lead converted to client account (${lead.businessName})`,
  });

  await logActivity(actorId, 'admin', 'convert_lead', 'business', businessId, lead.businessName, `Converted lead to client`);

  return businessId;
}

export async function createCRMActivity(activity: Partial<CRMActivity>): Promise<string> {
  const id = 'act_' + Date.now().toString() + Math.random().toString(36).substr(2, 5);
  const newAct: CRMActivity = {
    ...activity,
    id,
    createdAt: Date.now(),
  } as CRMActivity;
  
  await setDoc(doc(db, 'crmActivities', id), newAct);
  return id;
}

export async function getCRMActivities(leadId: string): Promise<CRMActivity[]> {
  const q = query(collection(db, 'crmActivities'), where('leadId', '==', leadId));
  const snapshot = await getDocs(q);
  // Sort manually or use composite index. For now manual sort on client side
  return snapshot.docs.map(doc => doc.data() as CRMActivity).sort((a, b) => b.createdAt - a.createdAt);
}

export async function getTasks(): Promise<CRMTask[]> {
  const q = query(collection(db, 'crmTasks'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as CRMTask);
}

export async function createTask(task: Partial<CRMTask>): Promise<string> {
  const id = 'task_' + Date.now().toString();
  const newTask: CRMTask = {
    ...task,
    id,
    createdAt: Date.now(),
    updatedAt: Date.now()
  } as CRMTask;
  await setDoc(doc(db, 'crmTasks', id), newTask);
  return id;
}

export async function updateTask(id: string, updates: Partial<CRMTask>): Promise<void> {
  updates.updatedAt = Date.now();
  await updateDoc(doc(db, 'crmTasks', id), updates);
}

export async function getGrowthAudits(): Promise<GrowthAudit[]> {
  const q = query(collection(db, 'growthAudits'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as GrowthAudit);
}

export async function getLeadAudits(leadId: string): Promise<GrowthAudit[]> {
  const q = query(collection(db, 'growthAudits'), where('leadId', '==', leadId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as GrowthAudit).sort((a, b) => b.createdAt - a.createdAt);
}

export async function createGrowthAudit(audit: Partial<GrowthAudit>): Promise<string> {
  const id = 'audit_' + Date.now().toString();
  const newAudit: GrowthAudit = {
    ...audit,
    id,
    createdAt: Date.now(),
    updatedAt: Date.now()
  } as GrowthAudit;
  await setDoc(doc(db, 'growthAudits', id), newAudit);
  return id;
}

export async function getProposals(): Promise<Proposal[]> {
  const q = query(collection(db, 'proposals'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Proposal);
}

export async function getLeadProposals(leadId: string): Promise<Proposal[]> {
  const q = query(collection(db, 'proposals'), where('leadId', '==', leadId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Proposal).sort((a, b) => b.createdAt - a.createdAt);
}

export async function createProposal(proposal: Partial<Proposal>): Promise<string> {
  const id = 'prop_' + Date.now().toString();
  const newProp: Proposal = {
    ...proposal,
    id,
    createdAt: Date.now(),
    updatedAt: Date.now()
  } as Proposal;
  await setDoc(doc(db, 'proposals', id), newProp);
  return id;
}

export async function getDashboardMetrics(): Promise<CRMDashboardMetrics> {
  const snapshot = await getDocs(collection(db, 'leads'));
  const leads = snapshot.docs.map(doc => doc.data() as Lead);
  
  let newLeads = 0;
  let qualifiedLeads = 0;
  let openOpportunities = 0;
  let discoveryCalls = 0;
  let growthAudits = 0;
  let proposalsSent = 0;
  let wonDeals = 0;
  let lostDeals = 0;
  let estimatedBudgetSum = 0;
  let countWithBudget = 0;

  leads.forEach(l => {
    if (l.status === 'New') newLeads++;
    if (l.status === 'Qualified') qualifiedLeads++;
    if (['New', 'Contacted', 'Qualified', 'Discovery Call', 'Growth Audit', 'Proposal', 'Negotiation'].includes(l.status)) openOpportunities++;
    if (l.status === 'Discovery Call') discoveryCalls++;
    if (l.status === 'Growth Audit') growthAudits++;
    if (l.status === 'Proposal' || l.status === 'Negotiation') proposalsSent++;
    if (l.status === 'Won') wonDeals++;
    if (l.status === 'Lost') lostDeals++;

    if (l.estimatedBudget && !isNaN(parseInt(l.estimatedBudget))) {
      // Basic extraction of numbers for metric
      const match = l.estimatedBudget.match(/(\d+)/);
      if (match) {
        estimatedBudgetSum += parseInt(match[0]) * 1000; // rough estimation
        countWithBudget++;
      }
    }
  });

  const totalClosed = wonDeals + lostDeals;
  const conversionRate = totalClosed > 0 ? (wonDeals / totalClosed) * 100 : 0;
  
  return {
    totalLeads: leads.length,
    newLeads,
    qualifiedLeads,
    openOpportunities,
    discoveryCalls,
    growthAudits,
    proposalsSent,
    wonDeals,
    lostDeals,
    conversionRate,
    averageEstimatedBudget: countWithBudget > 0 ? estimatedBudgetSum / countWithBudget : 0,
    pipelineValue: estimatedBudgetSum
  };
}
