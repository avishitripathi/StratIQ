import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  AnalyticsSummary,
  BusinessRecommendation,
  Competitor,
  FeatureGapColumn,
  IndustryId,
  IndustryMeta,
  MarketReport,
  UserProfile,
} from '../types';
import { ApiCompetitorPayload } from './apiService';

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Authentication required.');
  }
  return uid;
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `profiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'profiles', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: String(data.id),
      fullName: String(data.fullName ?? ''),
      email: String(data.email ?? ''),
      jobTitle: typeof data.jobTitle === 'string' ? data.jobTitle : 'Growth Analyst',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertUserProfile(profile: {
  id: string;
  fullName: string;
  email: string;
  jobTitle?: string;
}): Promise<UserProfile> {
  const path = `profiles/${profile.id}`;
  const fullName = profile.fullName.trim().slice(0, 120) || profile.email.split('@')[0];
  const email = profile.email.trim().slice(0, 254);
  const jobTitle = (profile.jobTitle ?? 'Growth Analyst').trim().slice(0, 80);

  try {
    const ref = doc(db, 'profiles', profile.id);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        id: profile.id,
        fullName,
        email,
        jobTitle,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        fullName,
        jobTitle,
        updatedAt: serverTimestamp(),
      });
    }
    return { id: profile.id, fullName, email, jobTitle };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listCompetitorsByUser(uid: string): Promise<Competitor[]> {
  const path = 'competitors';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId),
        industryId: data.industryId as IndustryId,
        name: String(data.companyName ?? ''),
        shortName: String(data.shortName ?? data.companyName ?? ''),
        priceMonthly: Number(data.startingPrice ?? 0),
        priceLabel: String(data.priceLabel ?? '$0 / user / mo'),
        hasFreePlan: Boolean(data.hasFreePlan),
        freePlan: String(data.freePlan ?? 'No free plan'),
        targetAudience: String(data.targetAudience ?? ''),
        keyFeatures: String(data.keyFeatures ?? ''),
        description: String(data.description ?? ''),
        featuresSupported: Number(data.featuresSupported ?? 0),
        isIllustrative: Boolean(data.isIllustrative),
        isCustom: !data.isIllustrative,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCompetitorRecord(input: {
  industryId: IndustryId;
  companyName: string;
  shortName: string;
  startingPrice: number;
  priceLabel: string;
  hasFreePlan: boolean;
  freePlan: string;
  targetAudience: string;
  keyFeatures: string;
  description: string;
  featuresSupported: number;
  isIllustrative: boolean;
}): Promise<Competitor> {
  const uid = requireUid();
  const docRef = doc(collection(db, 'competitors'));
  const path = `competitors/${docRef.id}`;

  try {
    await setDoc(docRef, {
      userId: uid,
      industryId: input.industryId,
      companyName: input.companyName.trim().slice(0, 120),
      shortName: input.shortName.trim().slice(0, 40),
      startingPrice: Math.max(0, Math.min(100000, Number(input.startingPrice))),
      priceLabel: input.priceLabel.trim().slice(0, 60),
      hasFreePlan: Boolean(input.hasFreePlan),
      freePlan: input.freePlan.trim().slice(0, 120),
      targetAudience: input.targetAudience.trim().slice(0, 200),
      keyFeatures: input.keyFeatures.trim().slice(0, 600),
      description: input.description.trim().slice(0, 1000),
      featuresSupported: Math.max(0, Math.min(50, Math.round(input.featuresSupported))),
      isIllustrative: Boolean(input.isIllustrative),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      id: docRef.id,
      userId: uid,
      industryId: input.industryId,
      name: input.companyName,
      shortName: input.shortName,
      priceMonthly: input.startingPrice,
      priceLabel: input.priceLabel,
      hasFreePlan: input.hasFreePlan,
      freePlan: input.freePlan,
      targetAudience: input.targetAudience,
      keyFeatures: input.keyFeatures,
      description: input.description,
      featuresSupported: input.featuresSupported,
      isIllustrative: input.isIllustrative,
      isCustom: !input.isIllustrative,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCompetitorRecord(
  competitorId: string,
  input: {
    companyName: string;
    shortName: string;
    startingPrice: number;
    priceLabel: string;
    hasFreePlan: boolean;
    freePlan: string;
    targetAudience: string;
    keyFeatures: string;
    description: string;
    featuresSupported: number;
    isIllustrative: boolean;
  }
): Promise<void> {
  const path = `competitors/${competitorId}`;
  try {
    await updateDoc(doc(db, 'competitors', competitorId), {
      companyName: input.companyName.trim().slice(0, 120),
      shortName: input.shortName.trim().slice(0, 40),
      startingPrice: Math.max(0, Math.min(100000, Number(input.startingPrice))),
      priceLabel: input.priceLabel.trim().slice(0, 60),
      hasFreePlan: Boolean(input.hasFreePlan),
      freePlan: input.freePlan.trim().slice(0, 120),
      targetAudience: input.targetAudience.trim().slice(0, 200),
      keyFeatures: input.keyFeatures.trim().slice(0, 600),
      description: input.description.trim().slice(0, 1000),
      featuresSupported: Math.max(0, Math.min(50, Math.round(input.featuresSupported))),
      isIllustrative: Boolean(input.isIllustrative),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCompetitorRecord(competitorId: string): Promise<void> {
  const path = `competitors/${competitorId}`;
  try {
    await deleteDoc(doc(db, 'competitors', competitorId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedIllustrativeCompetitors(
  industry: IndustryMeta
): Promise<Competitor[]> {
  const uid = requireUid();
  const batch = writeBatch(db);
  const created: Competitor[] = [];
  const path = 'competitors';

  try {
    for (const starter of industry.starterCompetitors.slice(0, 10)) {
      const ref = doc(collection(db, path));
      batch.set(ref, {
        userId: uid,
        industryId: industry.id,
        companyName: starter.name.slice(0, 120),
        shortName: (starter.shortName ?? starter.name).slice(0, 40),
        startingPrice: starter.priceMonthly,
        priceLabel: starter.priceLabel.slice(0, 60),
        hasFreePlan: Boolean(starter.hasFreePlan),
        freePlan: starter.freePlan.slice(0, 120),
        targetAudience: starter.targetAudience.slice(0, 200),
        keyFeatures: starter.keyFeatures.slice(0, 600),
        description: (starter.description ?? '').slice(0, 1000),
        featuresSupported: starter.featuresSupported,
        isIllustrative: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      created.push({
        id: ref.id,
        userId: uid,
        industryId: industry.id,
        ...starter,
        isIllustrative: true,
        isCustom: false,
      });
    }
    await batch.commit();
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listComparisonsByUser(
  uid: string
): Promise<Partial<Record<IndustryId, string[]>>> {
  const path = 'comparisons';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(10)
    );
    const snap = await getDocs(q);
    const map: Partial<Record<IndustryId, string[]>> = {};
    snap.docs.forEach((d) => {
      const data = d.data();
      const ind = data.industryId as IndustryId;
      if (Array.isArray(data.selectedCompetitors)) {
        map[ind] = data.selectedCompetitors
          .filter((x): x is string => typeof x === 'string')
          .slice(0, 20);
      }
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveComparisonSelection(
  industryId: IndustryId,
  selectedCompetitors: string[]
): Promise<void> {
  const uid = requireUid();
  const docId = `${uid}_${industryId}`;
  const path = `comparisons/${docId}`;
  const bounded = selectedCompetitors.slice(0, 20);

  try {
    const ref = doc(db, 'comparisons', docId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId: uid,
        industryId,
        selectedCompetitors: bounded,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        selectedCompetitors: bounded,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listReportsByUser(uid: string): Promise<MarketReport[]> {
  const path = 'reports';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => {
      const data = d.data();
      const rawComps = Array.isArray(data.competitorsSnapshot)
        ? data.competitorsSnapshot
        : [];
      const competitorsSnapshot: Competitor[] = rawComps.map((c: Record<string, unknown>) => ({
        id: String(c.id ?? ''),
        name: String(c.companyName ?? c.name ?? ''),
        shortName: String(c.shortName ?? c.companyName ?? ''),
        priceMonthly: Number(c.startingPrice ?? c.priceMonthly ?? 0),
        priceLabel: String(c.priceLabel ?? '$0 / user / mo'),
        hasFreePlan: Boolean(c.hasFreePlan),
        freePlan: String(c.freePlan ?? ''),
        targetAudience: String(c.targetAudience ?? ''),
        keyFeatures: String(c.keyFeatures ?? ''),
        description: String(c.description ?? ''),
        featuresSupported: Number(c.featuresSupported ?? 0),
        isIllustrative: Boolean(c.isIllustrative),
      }));

      return {
        id: d.id,
        userId: String(data.userId),
        title: String(data.title ?? 'Market Report'),
        industryId: data.industryId as IndustryId,
        industryName: String(data.industryName ?? ''),
        date: String(data.dateLabel ?? ''),
        summary: String(data.summary ?? ''),
        isPrimaryHighlight: Boolean(data.isPrimaryHighlight),
        isIllustrative: Boolean(data.isIllustrative),
        benchmarkFeatures: Number(data.benchmarkFeatures ?? 12),
        competitorsSnapshot,
        featureGaps: data.featureGaps as FeatureGapColumn,
        recommendations: (Array.isArray(data.recommendations)
          ? data.recommendations
          : []) as BusinessRecommendation[],
        analyticsSummary: data.analyticsSummary as AnalyticsSummary,
        _createdMs:
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : 0,
      };
    });

    list.sort((a, b) => b._createdMs - a._createdMs);
    return list.map(({ _createdMs: _unused, ...rest }) => rest);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createReportRecord(payload: {
  industryId: IndustryId;
  industryName: string;
  title: string;
  dateLabel: string;
  summary: string;
  isPrimaryHighlight: boolean;
  isIllustrative: boolean;
  benchmarkFeatures: number;
  competitorsSnapshot: ApiCompetitorPayload[];
  featureGaps: FeatureGapColumn;
  recommendations: BusinessRecommendation[];
  analyticsSummary: AnalyticsSummary;
}): Promise<MarketReport> {
  const uid = requireUid();
  const ref = doc(collection(db, 'reports'));
  const path = `reports/${ref.id}`;

  const boundedCompetitors = payload.competitorsSnapshot.slice(0, 50).map((c) => ({
    id: c.id,
    companyName: c.companyName.slice(0, 120),
    shortName: (c.shortName ?? c.companyName).slice(0, 40),
    startingPrice: c.startingPrice,
    priceLabel: c.priceLabel.slice(0, 60),
    hasFreePlan: c.hasFreePlan,
    freePlan: c.freePlan.slice(0, 120),
    targetAudience: c.targetAudience.slice(0, 200),
    keyFeatures: c.keyFeatures.slice(0, 600),
    description: (c.description ?? '').slice(0, 1000),
    featuresSupported: c.featuresSupported,
    isIllustrative: Boolean(c.isIllustrative),
  }));

  try {
    await setDoc(ref, {
      userId: uid,
      industryId: payload.industryId,
      industryName: payload.industryName.slice(0, 120),
      title: payload.title.slice(0, 160),
      dateLabel: payload.dateLabel.slice(0, 40),
      summary: payload.summary.slice(0, 600),
      isPrimaryHighlight: Boolean(payload.isPrimaryHighlight),
      benchmarkFeatures: payload.benchmarkFeatures,
      isIllustrative: Boolean(payload.isIllustrative),
      competitorsSnapshot: boundedCompetitors,
      featureGaps: {
        commonlyOffered: payload.featureGaps.commonlyOffered.slice(0, 20),
        missingFromMost: payload.featureGaps.missingFromMost.slice(0, 20),
        differentiationOpportunities:
          payload.featureGaps.differentiationOpportunities.slice(0, 20),
      },
      recommendations: payload.recommendations.slice(0, 20).map((r) => ({
        id: r.id,
        title: r.title.slice(0, 160),
        priority: r.priority,
        description: r.description.slice(0, 600),
        sourceBasis: r.sourceBasis ?? 'data-backed',
      })),
      analyticsSummary: payload.analyticsSummary,
      createdAt: serverTimestamp(),
    });

    return {
      id: ref.id,
      userId: uid,
      title: payload.title,
      industryId: payload.industryId,
      industryName: payload.industryName,
      date: payload.dateLabel,
      summary: payload.summary,
      isPrimaryHighlight: payload.isPrimaryHighlight,
      isIllustrative: payload.isIllustrative,
      benchmarkFeatures: payload.benchmarkFeatures,
      competitorsSnapshot: boundedCompetitors.map((c) => ({
        id: c.id,
        name: c.companyName,
        shortName: c.shortName,
        priceMonthly: c.startingPrice,
        priceLabel: c.priceLabel,
        hasFreePlan: c.hasFreePlan,
        freePlan: c.freePlan,
        targetAudience: c.targetAudience,
        keyFeatures: c.keyFeatures,
        description: c.description,
        featuresSupported: c.featuresSupported,
        isIllustrative: c.isIllustrative,
      })),
      featureGaps: payload.featureGaps,
      recommendations: payload.recommendations,
      analyticsSummary: payload.analyticsSummary,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteReportRecord(reportId: string): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    await deleteDoc(doc(db, 'reports', reportId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
