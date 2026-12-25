import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  X,
  ArrowUpDown,
  Trash2,
  Pencil,
  Database,
} from 'lucide-react';
import { formatCurrency } from '../data/markets';
import {
  ComparisonResult,
  Competitor,
  IndustryId,
  IndustryMeta,
} from '../types';

interface CompetitorsViewProps {
  industries: IndustryMeta[];
  selectedIndustryId: IndustryId;
  onSelectIndustry: (id: IndustryId) => void;
  competitors: Competitor[];
  selectedCompareIds: string[];
  comparisonResult: ComparisonResult | null;
  loadingData: boolean;
  seedingStarter: boolean;
  onLoadStarterData: () => void;
  onToggleCompare: (id: string) => void;
  onClearCompare: () => void;
  onSaveCompetitor: (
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
  ) => Promise<void>;
  onDeleteCompetitor: (id: string) => Promise<void>;
}

type SortField = 'name' | 'price' | 'default';

export function CompetitorsView({
  industries,
  selectedIndustryId,
  onSelectIndustry,
  competitors,
  selectedCompareIds,
  comparisonResult,
  loadingData,
  seedingStarter,
  onLoadStarterData,
  onToggleCompare,
  onClearCompare,
  onSaveCompetitor,
  onDeleteCompetitor,
}: CompetitorsViewProps) {
  const activeIndustry = industries.find((ind) => ind.id === selectedIndustryId);
  const benchmarkFeatures = activeIndustry?.benchmarkFeatures ?? 12;

  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('default');
  const [sortAsc, setSortAsc] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Add/Edit Competitor form state
  const [formName, setFormName] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formFreePlan, setFormFreePlan] = useState('Yes (Free personal)');
  const [formFeatures, setFormFeatures] = useState('');
  const [formAudience, setFormAudience] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formSupportCount, setFormSupportCount] = useState(
    Math.max(1, Math.round(benchmarkFeatures * 0.6))
  );
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const filteredCompetitors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = competitors.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.priceLabel.toLowerCase().includes(q) ||
        c.freePlan.toLowerCase().includes(q) ||
        c.keyFeatures.toLowerCase().includes(q) ||
        c.targetAudience.toLowerCase().includes(q)
      );
    });

    if (sortField === 'name') {
      list = [...list].sort((a, b) =>
        sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      );
    } else if (sortField === 'price') {
      list = [...list].sort((a, b) =>
        sortAsc ? a.priceMonthly - b.priceMonthly : b.priceMonthly - a.priceMonthly
      );
    }
    return list;
  }, [competitors, searchQuery, sortField, sortAsc]);

  const selectedCompetitors = useMemo(
    () => competitors.filter((c) => selectedCompareIds.includes(c.id)),
    [competitors, selectedCompareIds]
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const openAddModal = () => {
    setEditingId(undefined);
    setFormName('');
    setFormPrice('');
    setFormFreePlan('Yes (Free personal)');
    setFormFeatures('');
    setFormAudience('');
    setFormDescription('');
    setFormSupportCount(Math.max(1, Math.round(benchmarkFeatures * 0.6)));
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (comp: Competitor) => {
    setEditingId(comp.id);
    setFormName(comp.name);
    setFormPrice(comp.priceLabel);
    setFormFreePlan(comp.freePlan);
    setFormFeatures(comp.keyFeatures);
    setFormAudience(comp.targetAudience);
    setFormDescription(comp.description ?? '');
    setFormSupportCount(comp.featuresSupported);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = formName.trim();
    if (!trimmedName) {
      setFormError('Please enter a company name.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      await onSaveCompetitor(
        {
          companyName: trimmedName,
          startingPrice: formPrice.trim() || '$15 / user / mo',
          freePlan: formFreePlan.trim() || 'No free plan',
          keyFeatures: formFeatures.trim() || 'Projects, messages, schedules',
          targetAudience: formAudience.trim() || 'Small remote teams',
          description: formDescription.trim(),
          featuresSupported: Math.min(
            benchmarkFeatures,
            Math.max(0, Number(formSupportCount) || 0)
          ),
        },
        editingId
      );
      setModalOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save competitor.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteCompetitor(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[24px] font-semibold tracking-[-0.4px] leading-8 text-deep-navy">
            Competitors
          </h1>
          <p className="text-[14px] leading-5 text-light-on-surface-variant">
            Compare pricing, free plans, key features, and target audiences in one clean view.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-light-primary-container text-light-on-primary-container hover:bg-light-primary transition-colors self-start sm:self-auto text-[14px] font-medium whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Competitor</span>
        </button>
      </header>

      {/* Search Bar, Industry Selector & Selection Counter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-neutral-50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search competitors..."
              aria-label="Search competitors"
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-pure-white border border-neutral-90 text-[13px] text-deep-navy placeholder:text-neutral-50 focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
            />
          </div>

          <select
            aria-label="Filter by industry"
            value={selectedIndustryId}
            onChange={(e) => onSelectIndustry(e.target.value as IndustryId)}
            className="px-3.5 py-2 rounded-lg bg-pure-white border border-neutral-90 text-[13px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
          >
            {industries.map((ind) => (
              <option key={ind.id} value={ind.id}>
                {ind.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <span className="text-[12px] font-medium px-3.5 py-1.5 rounded-md bg-primary-95 text-light-primary tabular-nums whitespace-nowrap">
            {selectedCompetitors.length} selected to compare
          </span>
          {selectedCompetitors.length > 0 && (
            <button
              type="button"
              onClick={onClearCompare}
              className="text-[12px] font-medium text-light-on-surface-variant hover:text-deep-navy underline underline-offset-2 whitespace-nowrap"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Competitor Table */}
      <section className="w-full bg-pure-white border border-neutral-90 rounded-xl overflow-hidden">
        {loadingData ? (
          <div className="p-6 flex flex-col gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 bg-light-surface-container-low rounded animate-pulse" />
            ))}
          </div>
        ) : competitors.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <Database className="w-7 h-7 text-electric-blue" aria-hidden="true" />
            <p className="text-[14px] font-medium text-deep-navy">
              No competitors tracked in {activeIndustry?.name ?? 'this industry'} yet
            </p>
            <p className="text-[13px] text-light-on-surface-variant max-w-md">
              Add your first competitor directly or load the illustrative sample dataset to
              benchmark pricing and features.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 mt-1">
              <button
                type="button"
                disabled={seedingStarter}
                onClick={onLoadStarterData}
                className="px-4 py-2 rounded-lg bg-light-primary-container text-light-on-primary-container text-[13px] font-medium hover:bg-light-primary transition-colors disabled:opacity-60"
              >
                {seedingStarter ? 'Loading...' : 'Load Illustrative Sample Set'}
              </button>
              <button
                type="button"
                onClick={openAddModal}
                className="px-4 py-2 rounded-lg border border-neutral-90 text-[13px] font-medium text-deep-navy hover:bg-light-surface-container-low transition-colors"
              >
                Add Competitor
              </button>
            </div>
          </div>
        ) : filteredCompetitors.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <p className="text-[14px] font-medium text-deep-navy">
              No competitors match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 rounded-lg border border-neutral-90 text-[13px] font-medium text-deep-navy hover:bg-light-surface-container-low transition-colors"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead className="bg-light-surface-container-low border-b border-neutral-90">
                <tr>
                  <th scope="col" className="w-12 px-4 py-2.5">
                    <span className="sr-only">Select</span>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-light-on-surface-variant">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="inline-flex items-center gap-1 text-[12px] font-medium hover:text-deep-navy whitespace-nowrap"
                    >
                      <span>Company Name</span>
                      <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-light-on-surface-variant">
                    <button
                      type="button"
                      onClick={() => handleSort('price')}
                      className="inline-flex items-center gap-1 text-[12px] font-medium hover:text-deep-navy whitespace-nowrap"
                    >
                      <span>Starting Price</span>
                      <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-light-on-surface-variant text-[12px] font-medium whitespace-nowrap">
                    Free Plan
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-light-on-surface-variant text-[12px] font-medium">
                    Key Features
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-light-on-surface-variant text-[12px] font-medium">
                    Target Audience
                  </th>
                  <th scope="col" className="w-20 px-3 py-2.5 text-right text-[12px] font-medium text-light-on-surface-variant">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-90">
                {filteredCompetitors.map((comp) => {
                  const isChecked = selectedCompareIds.includes(comp.id);
                  return (
                    <tr
                      key={comp.id}
                      className={`transition-colors ${
                        isChecked
                          ? 'bg-primary-95/60'
                          : 'hover:bg-light-surface-container-low/50'
                      }`}
                    >
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleCompare(comp.id)}
                          aria-label={`Select ${comp.name}`}
                          className="w-4 h-4 rounded border-neutral-70 accent-electric-blue cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-[14px] font-semibold text-deep-navy">
                            {comp.name}
                          </span>
                          {comp.isIllustrative && (
                            <span className="text-[11px] text-neutral-50">
                              Illustrative sample
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 tabular-nums whitespace-nowrap">
                        <span className="text-[13px] text-deep-navy">
                          {comp.priceLabel}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`text-[13px] ${
                            comp.hasFreePlan
                              ? 'text-light-success'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {comp.freePlan}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-[13px] text-light-on-surface-variant">
                          {comp.keyFeatures}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-[13px] text-deep-navy">
                          {comp.targetAudience}
                        </span>
                      </td>
                      <td className="px-3 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(comp)}
                            aria-label={`Edit ${comp.name}`}
                            className="p-1.5 rounded text-neutral-50 hover:text-electric-blue hover:bg-primary-95 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === comp.id}
                            onClick={() => handleDelete(comp.id)}
                            aria-label={`Delete ${comp.name}`}
                            className="p-1.5 rounded text-neutral-50 hover:text-light-error hover:bg-error-95 transition-colors disabled:opacity-40"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Selected Comparison Summary */}
      {selectedCompetitors.length > 0 && (
        <section className="bg-primary-95 border border-primary-90 rounded-xl p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-deep-navy">
              Quick Comparison: Selected Competitors
            </h2>
            {comparisonResult && comparisonResult.totalSelected > 0 && (
              <div className="flex flex-wrap items-center gap-3 text-[12px] text-light-on-surface-variant tabular-nums">
                <span>
                  Avg: <strong className="text-deep-navy">{formatCurrency(comparisonResult.averageSelectedPrice)}</strong>
                </span>
                <span>·</span>
                <span>
                  Spread: <strong className="text-deep-navy">{formatCurrency(comparisonResult.priceSpread)}</strong>
                </span>
                <span>·</span>
                <span>
                  Free plans: <strong className="text-deep-navy">{comparisonResult.freePlanSharePct}%</strong>
                </span>
                {comparisonResult.highestCoverageCompany && (
                  <>
                    <span>·</span>
                    <span>
                      Top coverage: <strong className="text-deep-navy">{comparisonResult.highestCoverageCompany}</strong>
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedCompetitors.map((comp) => (
              <div
                key={comp.id}
                className="bg-pure-white border border-primary-90 rounded-lg p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-deep-navy truncate">
                    {comp.name}
                  </div>
                  <p className="text-[13px] text-light-on-surface-variant truncate">
                    {comp.freePlan}
                  </p>
                  <p className="text-[12px] text-neutral-50 mt-0.5 tabular-nums">
                    {comp.featuresSupported} / {benchmarkFeatures} features
                  </p>
                </div>
                <span className="font-mono text-[12px] font-medium text-light-primary tabular-nums whitespace-nowrap shrink-0">
                  {comp.priceLabel}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Add / Edit Competitor Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/40 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="competitor-modal-title"
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-pure-white border border-neutral-90 rounded-xl shadow-lg max-w-md w-full p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
          >
            <header className="flex items-center justify-between">
              <h2
                id="competitor-modal-title"
                className="text-[16px] font-semibold text-deep-navy"
              >
                {editingId ? 'Edit Competitor' : 'Add Competitor'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1 rounded text-light-on-surface-variant hover:text-deep-navy hover:bg-light-surface-container-low transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>

            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-deep-navy">
                  Company Name
                </span>
                <input
                  type="text"
                  autoFocus
                  value={formName}
                  onChange={(e) => {
                    setFormName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="e.g. Basecamp"
                  className="px-3.5 py-2 rounded-lg border border-neutral-90 text-[13px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-deep-navy">
                    Starting Price
                  </span>
                  <input
                    type="text"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="e.g. $15 / user / mo"
                    className="px-3.5 py-2 rounded-lg border border-neutral-90 text-[13px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-deep-navy">
                    Features (of {benchmarkFeatures})
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={benchmarkFeatures}
                    value={formSupportCount}
                    onChange={(e) => setFormSupportCount(Number(e.target.value))}
                    className="px-3.5 py-2 rounded-lg border border-neutral-90 text-[13px] text-deep-navy tabular-nums focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-deep-navy">
                  Free Plan
                </span>
                <input
                  type="text"
                  value={formFreePlan}
                  onChange={(e) => setFormFreePlan(e.target.value)}
                  placeholder="e.g. Yes (Free personal)"
                  className="px-3.5 py-2 rounded-lg border border-neutral-90 text-[13px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-deep-navy">
                  Key Features
                </span>
                <input
                  type="text"
                  value={formFeatures}
                  onChange={(e) => setFormFeatures(e.target.value)}
                  placeholder="e.g. Projects, messages, schedules"
                  className="px-3.5 py-2 rounded-lg border border-neutral-90 text-[13px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-deep-navy">
                  Target Audience
                </span>
                <input
                  type="text"
                  value={formAudience}
                  onChange={(e) => setFormAudience(e.target.value)}
                  placeholder="e.g. Remote agencies"
                  className="px-3.5 py-2 rounded-lg border border-neutral-90 text-[13px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-deep-navy">
                  Notes / Description (optional)
                </span>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Brief positioning notes..."
                  className="px-3.5 py-2 rounded-lg border border-neutral-90 text-[13px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none resize-none"
                />
              </label>

              {formError && (
                <span className="text-[12px] text-light-error">{formError}</span>
              )}
            </div>

            <footer className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-neutral-90 text-[13px] font-medium text-deep-navy hover:bg-light-surface-container-low transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-light-primary-container text-light-on-primary-container text-[14px] font-medium hover:bg-light-primary transition-colors disabled:opacity-60"
              >
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Save'}
              </button>
            </footer>
          </form>
        </div>
      )}
    </div>
  );
}
