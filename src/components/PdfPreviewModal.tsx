import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  FileText,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import { WHATSAPP_NUMBER_DISPLAY, WHATSAPP_NUMBER_E164 } from '../data/toursData';
import { generatePrezziPdfBlob, TripPdfDocumentData } from '../utils/pdfGenerator';

interface PdfPreviewModalProps {
  isOpen: boolean;
  data: TripPdfDocumentData | null;
  onClose: () => void;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({ isOpen, data, onClose }) => {
  const [previewMode, setPreviewMode] = useState<'sheet' | 'pdf'>('sheet');
  const [downloaded, setDownloaded] = useState(false);
  const [shareFeedback, setShareFeedback] = useState('');

  const generated = useMemo(() => {
    if (!isOpen || !data) return null;
    try {
      return generatePrezziPdfBlob(data);
    } catch {
      return null;
    }
  }, [isOpen, data]);

  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!generated) {
      setBlobUrl(null);
      return;
    }
    const url = URL.createObjectURL(generated.blob);
    setBlobUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [generated]);

  useEffect(() => {
    if (!isOpen) {
      setPreviewMode('sheet');
      setDownloaded(false);
      setShareFeedback('');
    }
  }, [isOpen]);

  const canSharePdfFile = useMemo(() => {
    if (!generated || typeof navigator === 'undefined') return false;
    if (typeof navigator.canShare !== 'function' || typeof File === 'undefined') return false;
    try {
      const testFile = new File([generated.blob], generated.filename, {
        type: 'application/pdf',
      });
      return navigator.canShare({ files: [testFile] });
    } catch {
      return false;
    }
  }, [generated]);

  if (!isOpen || !data) return null;

  const triggerDownload = () => {
    if (!blobUrl || !generated) return;
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = generated.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2400);
  };

  const handleNativeFileShare = async () => {
    if (!generated) return;
    try {
      const file = new File([generated.blob], generated.filename, {
        type: 'application/pdf',
      });
      await navigator.share({
        files: [file],
        title: `${data.headline} — Prezzi Tours`,
        text: data.whatsappSummary,
      });
      setShareFeedback('PDF shared successfully.');
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        triggerDownload();
        setShareFeedback(
          'PDF downloaded. Attach the file in WhatsApp using the button below.'
        );
      }
    }
  };

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(
    `${data.whatsappSummary}\n\n(Attaching Prezzi Tours PDF: ${
      generated?.filename || data.filename
    })`
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`PDF Preview — ${data.headline}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92vh] bg-[#FBFBF9] rounded-2xl border border-[#005A36]/20 shadow-emerald-high flex flex-col overflow-hidden"
      >
        {/* Top Modal Header */}
        <div className="px-5 py-4 bg-white border-b border-[#005A36]/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold text-[#005A36]">
              <FileText className="w-4 h-4 shrink-0" />
              <span className="truncate">{data.documentTitle}</span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#111827] truncate mt-0.5">
              {generated?.filename || data.filename}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Preview Mode Switcher */}
            <div
              role="tablist"
              aria-label="Preview display mode"
              className="inline-flex items-center p-0.5 bg-[#F3F4F0] rounded-lg border border-[#005A36]/10"
            >
              <button
                type="button"
                role="tab"
                aria-selected={previewMode === 'sheet'}
                onClick={() => setPreviewMode('sheet')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  previewMode === 'sheet'
                    ? 'bg-white text-[#005A36] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Document Preview</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewMode === 'pdf'}
                onClick={() => setPreviewMode('pdf')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  previewMode === 'pdf'
                    ? 'bg-white text-[#005A36] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Raw PDF</span>
              </button>
            </div>

            <button
              type="button"
              aria-label="Close PDF preview"
              onClick={onClose}
              className="w-9 h-9 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F3F4F0] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Preview Viewport */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#E9ECE7]">
          {previewMode === 'pdf' && blobUrl ? (
            <div className="space-y-3">
              <iframe
                src={blobUrl}
                title={`Generated PDF preview for ${data.headline}`}
                className="w-full h-[60vh] rounded-xl border border-[#005A36]/20 bg-white shadow-emerald-low"
              />
              <p className="text-xs text-[#4B5563] text-center">
                If your browser blocks inline PDF frames, switch to{' '}
                <button
                  type="button"
                  onClick={() => setPreviewMode('sheet')}
                  className="font-bold text-[#005A36] underline cursor-pointer"
                >
                  Document Preview
                </button>{' '}
                or click Download PDF below.
              </p>
            </div>
          ) : (
            /* Exact A4 Visual Sheet Preview */
            <div className="max-w-[720px] mx-auto bg-white rounded-xl shadow-emerald-mid border border-[#005A36]/15 overflow-hidden">
              {/* Emerald Header matching jsPDF */}
              <div className="bg-[#004025] text-white px-6 py-5 border-b-4 border-[#FFB800] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight">
                    PREZZI TOURS · JAMAICA
                  </h3>
                  <p className="text-xs text-[#D1FAE5] mt-0.5">
                    Your Journey, Our Priority! · Licensed Island Excursions &amp; Transfers
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs font-bold text-[#FFB800] font-mono">
                    WhatsApp: {WHATSAPP_NUMBER_DISPLAY}
                  </p>
                  <p className="text-[11px] text-white/85 mt-0.5">{data.generatedDate}</p>
                </div>
              </div>

              {/* A4 Body */}
              <div className="p-6 sm:p-8 space-y-6">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#005A36]">
                    {data.documentTitle}
                    {data.referenceCode ? ` · REF: ${data.referenceCode}` : ''}
                    {data.statusLabel ? ` · ${data.statusLabel}` : ''}
                  </p>
                  <h4 className="text-2xl font-extrabold text-[#111827] leading-tight">
                    {data.headline}
                  </h4>
                  {data.subheadline && (
                    <p className="text-sm text-[#3F4942] leading-relaxed">{data.subheadline}</p>
                  )}
                </div>

                {/* Details Grid */}
                {data.details.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#F3F4F0] border border-[#005A36]/10">
                    {data.details.map((row) => (
                      <div key={row.label}>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4B5563] block">
                          {row.label}
                        </span>
                        <span className="text-sm font-bold text-[#111827] tabular-nums">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Pricing Summary */}
                <div className="p-4 rounded-xl bg-[#E6F5EE] border border-[#005A36]/30 space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#004025]">
                      {data.pricing.label}
                    </span>
                    <span className="text-lg font-extrabold font-mono text-[#005A36] tabular-nums">
                      {data.pricing.totalLabel}
                    </span>
                  </div>
                  {data.pricing.breakdownLines.map((line) => (
                    <div
                      key={line.label}
                      className="flex items-baseline justify-between gap-2 text-xs text-[#3F4942] tabular-nums"
                    >
                      <span>{line.label}</span>
                      <span className="font-semibold">{line.amount}</span>
                    </div>
                  ))}
                  {data.pricing.note && (
                    <p className="text-[11px] italic text-[#7C5800] pt-1">
                      {data.pricing.note}
                    </p>
                  )}
                </div>

                {/* Sections */}
                {data.sections.map((section) => {
                  if (section.items.length === 0) return null;
                  return (
                    <div key={section.title} className="space-y-2.5">
                      <h5 className="text-sm font-extrabold text-[#004025] pb-1.5 border-b border-[#005A36]/15">
                        {section.title}
                      </h5>
                      <ul className="space-y-2">
                        {section.items.map((item, idx) => {
                          const hasCheckbox = typeof item.checked === 'boolean';
                          return (
                            <li
                              key={`${section.title}-${idx}`}
                              className="flex items-start gap-2.5 text-xs"
                            >
                              {hasCheckbox ? (
                                <span
                                  className={`mt-0.5 w-3.5 h-3.5 rounded-xs border flex items-center justify-center shrink-0 ${
                                    item.checked
                                      ? 'bg-[#005A36] border-[#005A36] text-white'
                                      : 'border-[#6B7280] bg-white'
                                  }`}
                                >
                                  {item.checked && <Check className="w-2.5 h-2.5" />}
                                </span>
                              ) : (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#005A36] shrink-0 mt-1.5" />
                              )}
                              <div className="space-y-0.5 min-w-0">
                                <span
                                  className={`font-bold block ${
                                    hasCheckbox && item.checked
                                      ? 'line-through text-[#4B5563]'
                                      : 'text-[#111827]'
                                  }`}
                                >
                                  {item.title}
                                </span>
                                {item.detail && (
                                  <span className="text-[#4B5563] block leading-relaxed">
                                    {item.detail}
                                  </span>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}

                <div className="pt-4 border-t border-[#E5E7EB] text-[11px] text-[#6B7280] flex flex-wrap justify-between gap-2">
                  <span>
                    Prezzi Tours Jamaica · Montego Bay · Ocho Rios · Falmouth · Negril
                  </span>
                  <span>WhatsApp {WHATSAPP_NUMBER_DISPLAY}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="px-5 py-4 bg-white border-t border-[#005A36]/10 space-y-2.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#4B5563]">
              {shareFeedback ||
                'Preview your PDF above, download a copy, or send it to Prezzitours via WhatsApp.'}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={triggerDownload}
                disabled={!blobUrl}
                className="px-4 py-2.5 text-xs font-bold text-white bg-[#005A36] hover:bg-[#00472A] rounded-lg inline-flex items-center gap-2 transition-colors shadow-emerald-low cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {downloaded ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>{downloaded ? 'PDF Downloaded' : 'Download PDF'}</span>
              </button>

              {canSharePdfFile && (
                <button
                  type="button"
                  onClick={handleNativeFileShare}
                  className="px-4 py-2.5 text-xs font-bold text-[#005A36] bg-[#E6F5EE] hover:bg-[#D5EFE2] border border-[#005A36]/20 rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share PDF File</span>
                </button>
              )}

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  triggerDownload();
                  setShareFeedback(
                    `Downloaded ${generated?.filename || 'PDF'} — tap the attach icon in WhatsApp to send it.`
                  );
                }}
                className="px-4 py-2.5 text-xs font-bold text-[#111827] bg-[#FFB800] hover:bg-[#FFBA20] rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send PDF via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
