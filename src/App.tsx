/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, MailCheck } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { OverviewView } from './components/OverviewView';
import { CompetitorsView } from './components/CompetitorsView';
import { MarketInsightsView } from './components/MarketInsightsView';
import { ReportsView } from './components/ReportsView';
import { AuthScreen } from './components/AuthScreen';
import { useAuth } from './contexts/AuthContext';
import {
  buildReportSnapshotApi,
  computeComparisonApi,
  computeInsightsApi,
  fetchIndustriesApi,
  validateCompetitorApi,
} from './services/apiService';
import {
  createCompetitorRecord,
  createReportRecord,
  deleteCompetitorRecord,
  deleteReportRecord,
  listComparisonsByUser,
  listCompetitorsByUser,
  listReportsByUser,
  saveComparisonSelection,
  seedIllustrativeCompetitors,
  updateCompetitorRecord,
} from './services/firestoreService';
import {
  ComparisonResult,
  Competitor,
  ComputedInsights,
  IndustryId,
  IndustryMeta,
  MarketReport,
  NavPage,
} from './types';

const VALID_PAGES: NavPage[] = ['overview', 'competitors', 'insights', 'reports'];

function getPageFromHash(): NavPage {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  return VALID_PAGES.includes(hash as NavPage) ? (hash as NavPage) : 'overview';
}

export default function App() {
  const {
    user,
    profile,
    authReady,
    emailVerified,
    resendVerificationEmail,
    refreshAuthUser,
    logout,
  } = useAuth();

  const [activePage, setActivePage] = useState<NavPage>(() => getPageFromHash());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [industries, setIndustries] = useState<IndustryMeta[]>([]);
  const [selectedIndustryId, setSelectedIndustryId] = useState<IndustryId>('pm');
  const [allCompetitors, setAllCompetitors] = useState<Competitor[]>([]);
  const [compareMap, setCompareMap] = useState<Partial<Record<IndustryId, string[]>>>({});
  const [reports, setReports] = useState<MarketReport[]>([]);

  const [insights, setInsights] = useState<ComputedInsights | null>(null);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);

  const [loadingData, setLoadingData] = useState(false);
  const [seedingStarter, setSeedingStarter] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null);

  useEffect(() => {
    const onHashChange = () => setActivePage(getPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const titles: Record<NavPage, string> = {
      overview: 'Overview — StratIQ',
      competitors: 'Competitors — StratIQ',
      insights: 'Market Insights — StratIQ',
      reports: 'Reports — StratIQ',
    };
    document.title = user ? titles[activePage] : 'Sign In — StratIQ';
  }, [activePage, user]);

  // Load industries from Express API and user-owned records from Firestore
  const loadWorkspaceData = useCallback(async (uid: string) => {
    setLoadingData(true);
    setDataError(null);
    try {
      const [industryList, comps, comparisons, userReports] = await Promise.all([
        fetchIndustriesApi(),
        listCompetitorsByUser(uid),
        listComparisonsByUser(uid),
        listReportsByUser(uid),
      ]);
      setIndustries(industryList);
      setAllCompetitors(comps);
      setCompareMap(comparisons);
      setReports(userReports);
    } catch (err) {
      setDataError(
        err instanceof Error
          ? err.message
          : 'Unable to load workspace data. Please refresh and try again.'
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setIndustries([]);
      setAllCompetitors([]);
      setCompareMap({});
      setReports([]);
      setInsights(null);
      setComparisonResult(null);
      return;
    }
    void loadWorkspaceData(user.uid);
  }, [authReady, user, loadWorkspaceData]);

  const activeCompetitors = useMemo(
    () => allCompetitors.filter((c) => c.industryId === selectedIndustryId),
    [allCompetitors, selectedIndustryId]
  );

  const selectedCompareIds = useMemo(
    () => compareMap[selectedIndustryId] ?? [],
    [compareMap, selectedIndustryId]
  );

  // Recalculate live insights via Express backend whenever industry or competitors change
  useEffect(() => {
    if (!user || industries.length === 0) return;
    let cancelled = false;
    void computeInsightsApi(selectedIndustryId, activeCompetitors)
      .then((res) => {
        if (!cancelled) setInsights(res);
      })
      .catch(() => {
        if (!cancelled) setInsights(null);
      });
    return () => {
      cancelled = true;
    };
  }, [user, industries.length, selectedIndustryId, activeCompetitors]);

  // Recalculate side-by-side comparison metrics via Express backend
  useEffect(() => {
    if (!user || industries.length === 0) return;
    const selected = activeCompetitors.filter((c) =>
      selectedCompareIds.includes(c.id)
    );
    if (selected.length === 0) {
      setComparisonResult(null);
      return;
    }
    let cancelled = false;
    void computeComparisonApi(selectedIndustryId, selected)
      .then((res) => {
        if (!cancelled) setComparisonResult(res);
      })
      .catch(() => {
        if (!cancelled) setComparisonResult(null);
      });
    return () => {
      cancelled = true;
    };
  }, [user, industries.length, selectedIndustryId, activeCompetitors, selectedCompareIds]);

  const handleNavigate = (page: NavPage) => {
    setActivePage(page);
    if (window.location.hash !== `#${page}`) {
      window.location.hash = page;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const ensureVerifiedForWrite = (): boolean => {
    if (!emailVerified) {
      setDataError(
        'Please verify your email address before saving changes to your workspace.'
      );
      return false;
    }
    return true;
  };

  const handleLoadStarterData = async () => {
    if (!ensureVerifiedForWrite()) return;
    const meta = industries.find((ind) => ind.id === selectedIndustryId);
    if (!meta) return;

    setSeedingStarter(true);
    setDataError(null);
    try {
      const created = await seedIllustrativeCompetitors(meta);
      setAllCompetitors((prev) => [...prev, ...created]);
      if (created.length >= 2) {
        const defaultIds = [created[0].id, created[1].id];
        setCompareMap((prev) => ({ ...prev, [selectedIndustryId]: defaultIds }));
        await saveComparisonSelection(selectedIndustryId, defaultIds);
      }
    } catch (err) {
      setDataError(
        err instanceof Error
          ? err.message
          : 'Unable to load sample competitors.'
      );
    } finally {
      setSeedingStarter(false);
    }
  };

  const handleSaveCompetitor = async (
    payload: {
      companyName: string;
      startingPrice: string;
      freePlan: string;
      keyFeatures: string;
      targetAudience: string;
      description: string;
      featuresSupported: number;
    },
    editingId?: string
  ) => {
    if (!ensureVerifiedForWrite()) {
      throw new Error('Verify your email address first to save changes.');
    }

    const validated = await validateCompetitorApi({
      industryId: selectedIndustryId,
      companyName: payload.companyName,
      startingPrice: payload.startingPrice,
      freePlan: payload.freePlan,
      targetAudience: payload.targetAudience,
      keyFeatures: payload.keyFeatures,
      description: payload.description,
      featuresSupported: payload.featuresSupported,
    });

    if (editingId) {
      await updateCompetitorRecord(editingId, validated);
      setAllCompetitors((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? {
                ...c,
                name: validated.companyName,
                shortName: validated.shortName,
                priceMonthly: validated.startingPrice,
                priceLabel: validated.priceLabel,
                hasFreePlan: validated.hasFreePlan,
                freePlan: validated.freePlan,
                targetAudience: validated.targetAudience,
                keyFeatures: validated.keyFeatures,
                description: validated.description,
                featuresSupported: validated.featuresSupported,
                isIllustrative: false,
                isCustom: true,
              }
            : c
        )
      );
    } else {
      const created = await createCompetitorRecord(validated);
      setAllCompetitors((prev) => [...prev, created]);
    }
  };

  const handleDeleteCompetitor = async (competitorId: string) => {
    if (!ensureVerifiedForWrite()) return;
    setDataError(null);
    try {
      await deleteCompetitorRecord(competitorId);
      setAllCompetitors((prev) => prev.filter((c) => c.id !== competitorId));
      const nextIds = (compareMap[selectedIndustryId] ?? []).filter(
        (id) => id !== competitorId
      );
      if (nextIds.length !== (compareMap[selectedIndustryId] ?? []).length) {
        setCompareMap((prev) => ({ ...prev, [selectedIndustryId]: nextIds }));
        await saveComparisonSelection(selectedIndustryId, nextIds);
      }
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Unable to delete competitor.'
      );
    }
  };

  const handleToggleCompare = (competitorId: string) => {
    const current = compareMap[selectedIndustryId] ?? [];
    const nextIds = current.includes(competitorId)
      ? current.filter((id) => id !== competitorId)
      : [...current, competitorId];
    setCompareMap((prev) => ({ ...prev, [selectedIndustryId]: nextIds }));
    if (emailVerified) {
      void saveComparisonSelection(selectedIndustryId, nextIds).catch(() => {
        // Keep optimistic UI selection visible while notifying user
      });
    }
  };

  const handleClearCompare = () => {
    setCompareMap((prev) => ({ ...prev, [selectedIndustryId]: [] }));
    if (emailVerified) {
      void saveComparisonSelection(selectedIndustryId, []).catch(() => {});
    }
  };

  const handleGenerateReport = async (): Promise<MarketReport> => {
    if (!ensureVerifiedForWrite()) {
      throw new Error('Verify your email address first to generate and save reports.');
    }
    const snapshot = await buildReportSnapshotApi(
      selectedIndustryId,
      activeCompetitors
    );
    const saved = await createReportRecord({
      industryId: snapshot.industryId,
      industryName: snapshot.industryName,
      title: snapshot.title,
      dateLabel: snapshot.dateLabel,
      summary: snapshot.summary,
      isPrimaryHighlight: true,
      isIllustrative: Boolean(snapshot.isIllustrative),
      benchmarkFeatures: snapshot.benchmarkFeatures,
      competitorsSnapshot: snapshot.competitorsSnapshot,
      featureGaps: snapshot.featureGaps,
      recommendations: snapshot.recommendations,
      analyticsSummary: snapshot.analyticsSummary ?? {
        totalCompetitors: activeCompetitors.length,
        averagePrice: 0,
        lowestPrice: 0,
        highestPrice: 0,
        lowestCompany: '',
        highestCompany: '',
        freePlanCount: 0,
        averageFeatureCoveragePct: 0,
      },
    });
    setReports((prev) => [saved, ...prev]);
    return saved;
  };

  const handleDeleteReport = async (reportId: string) => {
    if (!ensureVerifiedForWrite()) return;
    await deleteReportRecord(reportId);
    setReports((prev) => prev.filter((r) => r.id !== reportId));
  };

  const handleLogout = async () => {
    await logout();
    window.location.hash = '';
    setActivePage('overview');
  };

  const handleResendVerification = async () => {
    try {
      await resendVerificationEmail();
      setVerifyFeedback('Verification email sent. Check your inbox.');
    } catch {
      setVerifyFeedback('Could not resend right now. Please wait a minute and retry.');
    }
  };

  const handleRefreshVerification = async () => {
    const verified = await refreshAuthUser();
    if (verified) {
      setVerifyFeedback(null);
      setDataError(null);
      if (user) {
        void loadWorkspaceData(user.uid);
      }
    } else {
      setVerifyFeedback('Email is not verified yet. Please click the link in your inbox.');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-pure-white flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary-90 border-t-electric-blue rounded-full animate-spin" />
          <span className="text-[13px] text-light-on-surface-variant">
            Loading StratIQ...
          </span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const activeIndustryMeta = industries.find((ind) => ind.id === selectedIndustryId);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-pure-white text-deep-navy">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onOpenMobile={() => setMobileMenuOpen(true)}
        onCloseMobile={() => setMobileMenuOpen(false)}
        profile={profile}
        onLogout={handleLogout}
      />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-8 max-w-6xl mx-auto w-full flex flex-col gap-6">
        {!emailVerified && (
          <div
            role="status"
            className="bg-warning-95 border border-light-warning/20 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px] text-deep-navy"
          >
            <div className="flex items-start gap-2.5">
              <MailCheck className="w-4 h-4 text-light-warning shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-0.5">
                <span className="font-medium">
                  Verify your email address to save competitors and reports.
                </span>
                {verifyFeedback && (
                  <span className="text-[12px] text-light-on-surface-variant">
                    {verifyFeedback}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResendVerification}
                className="px-3 py-1.5 rounded-lg border border-light-warning/30 bg-pure-white text-[12px] font-medium text-deep-navy hover:bg-light-surface-container-low"
              >
                Resend Email
              </button>
              <button
                type="button"
                onClick={handleRefreshVerification}
                className="px-3 py-1.5 rounded-lg bg-deep-navy text-pure-white text-[12px] font-medium hover:bg-neutral-20"
              >
                I Verified
              </button>
            </div>
          </div>
        )}

        {dataError && (
          <div
            role="alert"
            className="bg-error-95 border border-light-error/20 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-[13px] text-light-error"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{dataError}</span>
            </div>
            <button
              type="button"
              onClick={() => setDataError(null)}
              className="text-[12px] font-medium underline whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        )}

        {activePage === 'overview' && (
          <OverviewView
            industries={industries}
            selectedIndustryId={selectedIndustryId}
            onSelectIndustry={setSelectedIndustryId}
            competitors={activeCompetitors}
            insights={insights}
            loadingData={loadingData}
            seedingStarter={seedingStarter}
            onLoadStarterData={handleLoadStarterData}
            onGoToCompetitors={() => handleNavigate('competitors')}
            onViewFullAnalysis={() => handleNavigate('insights')}
          />
        )}

        {activePage === 'competitors' && (
          <CompetitorsView
            industries={industries}
            selectedIndustryId={selectedIndustryId}
            onSelectIndustry={setSelectedIndustryId}
            competitors={activeCompetitors}
            selectedCompareIds={selectedCompareIds}
            comparisonResult={comparisonResult}
            loadingData={loadingData}
            seedingStarter={seedingStarter}
            onLoadStarterData={handleLoadStarterData}
            onToggleCompare={handleToggleCompare}
            onClearCompare={handleClearCompare}
            onSaveCompetitor={handleSaveCompetitor}
            onDeleteCompetitor={handleDeleteCompetitor}
          />
        )}

        {activePage === 'insights' && (
          <MarketInsightsView
            industries={industries}
            selectedIndustryId={selectedIndustryId}
            onSelectIndustry={setSelectedIndustryId}
            competitors={activeCompetitors}
            insights={insights}
            loadingData={loadingData}
          />
        )}

        {activePage === 'reports' && (
          <ReportsView
            reports={reports}
            activeIndustry={activeIndustryMeta}
            loadingData={loadingData}
            onGenerateReport={handleGenerateReport}
            onDeleteReport={handleDeleteReport}
          />
        )}
      </main>
    </div>
  );
}
