import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FilePlus2,
  X,
  FileSpreadsheet,
  Trash2,
} from 'lucide-react';
import { IndustryMeta, MarketReport } from '../types';
import { formatCurrency } from '../data/markets';
import { downloadReportCsv, downloadReportPdf } from '../utils/pdfExport';

interface ReportsViewProps {
  reports: MarketReport[];
  activeIndustry: IndustryMeta | undefined;
  loadingData: boolean;
  onGenerateReport: () => Promise<MarketReport>;
  onDeleteReport: (id: string) => Promise<void>;
}

export function ReportsView({
  reports,
  activeIndustry,
  loadingData,
  onGenerateReport,
  onDeleteReport,
}: ReportsViewProps) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [previewReport, setPreviewReport] = useState<MarketReport | null>(null);
  const [generating, setGenerating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!previewReport) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewReport(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewReport]);

  const handleDownloadPdf = (report: MarketReport) => {
    downloadReportPdf(report);
    setToastMessage(`Prepared "${report.title}.pdf" for download.`);
  };

  const handleDownloadCsv = (report: MarketReport) => {
    downloadReportCsv(report);
    setToastMessage(`Prepared "${report.title}.csv" for download.`);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const created = await onGenerateReport();
      setToastMessage(
        `Saved "${created.title}" snapshot for ${created.industryName}.`
      );
    } catch (err) {
      setToastMessage(
        err instanceof Error ? err.message : 'Unable to generate report snapshot.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (report: MarketReport) => {
    setDeletingId(report.id);
    try {
      await onDeleteReport(report.id);
      if (previewReport?.id === report.id) {
        setPreviewReport(null);
      }
      setToastMessage(`Deleted report "${report.title}".`);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[24px] font-semibold tracking-[-0.4px] leading-8 text-deep-navy">
            Reports
          </h1>
          <p className="text-[14px] leading-5 text-light-on-surface-variant">
            View, preview, and download your saved market analysis reports.
          </p>
        </div>

        <button
          type="button"
          disabled={generating}
          onClick={handleGenerate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-neutral-90 bg-pure-white text-deep-navy hover:bg-light-surface-container-low transition-colors self-start sm:self-auto text-[14px] font-medium whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          <FilePlus2 className="w-4 h-4 text-electric-blue" aria-hidden="true" />
          <span>
            {generating
              ? 'Generating...'
              : `Generate ${activeIndustry ? activeIndustry.name.split(' ')[0] : ''} Snapshot`}
          </span>
        </button>
      </header>

      {toastMessage && (
        <div
          role="status"
          className="bg-primary-95 border border-primary-90 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-electric-blue shrink-0" aria-hidden="true" />
            <span className="text-[13px] text-deep-navy">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="text-light-on-surface-variant hover:text-deep-navy p-0.5 rounded"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Reports List (Mobile Cards + Desktop Table) */}
      <section className="w-full bg-pure-white border border-neutral-90 rounded-xl overflow-hidden">
        {loadingData ? (
          <div className="p-6 flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 bg-light-surface-container-low rounded animate-pulse" />
            ))}
          </div>
        ) : reports.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <p className="text-[14px] font-medium text-deep-navy">
              No saved reports yet
            </p>
            <p className="text-[13px] text-light-on-surface-variant max-w-md">
              Generate a snapshot to freeze the latest competitor pricing, feature gaps,
              and recommendations into your account for PDF &amp; CSV export.
            </p>
            <button
              type="button"
              disabled={generating}
              onClick={handleGenerate}
              className="px-4 py-2 rounded-lg bg-light-primary-container text-light-on-primary-container text-[13px] font-medium hover:bg-light-primary transition-colors"
            >
              Generate First Report
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-neutral-90">
              {reports.map((report) => (
                <div key={report.id} className="p-4 flex flex-col gap-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewReport(report)}
                      className="text-left text-[14px] font-semibold text-deep-navy hover:text-electric-blue transition-colors"
                    >
                      {report.title}
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === report.id}
                      onClick={() => handleDelete(report)}
                      aria-label={`Delete ${report.title}`}
                      className="p-1 text-neutral-50 hover:text-light-error rounded"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[12px] font-medium px-2.5 py-1 rounded whitespace-nowrap ${
                          report.isPrimaryHighlight
                            ? 'bg-primary-95 text-light-primary'
                            : 'bg-light-surface-container-low text-deep-navy'
                        }`}
                      >
                        {report.industryName}
                      </span>
                      <span className="text-[13px] text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {report.date}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadPdf(report)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-light-primary-container text-light-on-primary-container text-[12px] font-medium hover:bg-light-primary transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-neutral-90">
                  <tr>
                    <th
                      scope="col"
                      className="px-4 py-2.5 text-[12px] font-medium text-light-on-surface-variant"
                    >
                      Report Title
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-2.5 text-[12px] font-medium text-light-on-surface-variant"
                    >
                      Industry
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-2.5 text-[12px] font-medium text-light-on-surface-variant"
                    >
                      Date
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-2.5 text-[12px] font-medium text-light-on-surface-variant text-right"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-90">
                  {reports.map((report) => (
                    <tr
                      key={report.id}
                      className="hover:bg-light-surface-container-low/60 transition-colors"
                    >
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => setPreviewReport(report)}
                          className="text-left text-[14px] font-semibold text-deep-navy hover:text-electric-blue transition-colors"
                        >
                          {report.title}
                        </button>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`text-[12px] font-medium px-2.5 py-1 rounded ${
                            report.isPrimaryHighlight
                              ? 'bg-primary-95 text-light-primary'
                              : 'bg-light-surface-container-low text-deep-navy'
                          }`}
                        >
                          {report.industryName}
                        </span>
                      </td>
                      <td className="px-4 py-4 tabular-nums whitespace-nowrap">
                        <span className="text-[13px] text-light-on-surface-variant">
                          {report.date}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDownloadPdf(report)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-light-primary-container text-light-on-primary-container text-[12px] font-medium hover:bg-light-primary transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Download</span>
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === report.id}
                            onClick={() => handleDelete(report)}
                            aria-label={`Delete ${report.title}`}
                            className="p-1.5 rounded text-neutral-50 hover:text-light-error hover:bg-error-95 transition-colors disabled:opacity-40"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Report Preview Modal */}
      {previewReport && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/40 flex items-center justify-center p-4"
          onClick={() => setPreviewReport(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-preview-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-pure-white border border-neutral-90 rounded-xl shadow-lg max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 flex flex-col gap-5"
          >
            <header className="flex items-start justify-between gap-4 border-b border-neutral-90 pb-4">
              <div className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-light-primary">
                  {previewReport.industryName} · {previewReport.date}
                </span>
                <h2
                  id="report-preview-title"
                  className="text-[18px] font-semibold text-deep-navy"
                >
                  {previewReport.title}
                </h2>
                <p className="text-[13px] text-light-on-surface-variant">
                  {previewReport.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                aria-label="Close preview"
                className="p-1 rounded text-light-on-surface-variant hover:text-deep-navy hover:bg-light-surface-container-low transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-primary-95 rounded-lg p-3">
                <div className="text-[12px] text-light-primary">Competitors</div>
                <div className="text-[20px] font-bold text-deep-navy tabular-nums">
                  {previewReport.competitorsSnapshot.length}
                </div>
              </div>
              <div className="bg-light-surface-container-low rounded-lg p-3">
                <div className="text-[12px] text-light-on-surface-variant">Avg Price</div>
                <div className="text-[20px] font-bold text-deep-navy tabular-nums">
                  {formatCurrency(
                    previewReport.analyticsSummary?.averagePrice ??
                      (previewReport.competitorsSnapshot.length > 0
                        ? previewReport.competitorsSnapshot.reduce(
                            (s, c) => s + c.priceMonthly,
                            0
                          ) / previewReport.competitorsSnapshot.length
                        : 0)
                  )}
                </div>
              </div>
              <div className="bg-light-surface-container-low rounded-lg p-3">
                <div className="text-[12px] text-light-on-surface-variant">Benchmarks</div>
                <div className="text-[20px] font-bold text-deep-navy tabular-nums">
                  {previewReport.benchmarkFeatures}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="text-[14px] font-semibold text-deep-navy">
                Competitor Snapshot
              </h3>
              <div className="border border-neutral-90 rounded-lg divide-y divide-neutral-90">
                {previewReport.competitorsSnapshot.map((c) => (
                  <div
                    key={c.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-[13px]"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-deep-navy">{c.name}</span>
                      <span className="text-light-on-surface-variant">
                        {' '}
                        · {c.targetAudience}
                      </span>
                    </div>
                    <span className="font-mono text-[12px] text-light-primary tabular-nums whitespace-nowrap">
                      {c.priceLabel}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="text-[14px] font-semibold text-deep-navy">
                Key Differentiation Opportunities
              </h3>
              <ul className="list-disc pl-5 text-[13px] text-light-on-surface-variant flex flex-col gap-1">
                {previewReport.featureGaps.differentiationOpportunities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <footer className="flex flex-wrap justify-end gap-2 pt-3 border-t border-neutral-90">
              <button
                type="button"
                onClick={() => handleDownloadCsv(previewReport)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-neutral-90 text-[13px] font-medium text-deep-navy hover:bg-light-surface-container-low transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                <span>Download CSV</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadPdf(previewReport)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary-container text-light-on-primary-container text-[13px] font-medium hover:bg-light-primary transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download PDF</span>
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
