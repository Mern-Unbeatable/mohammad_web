import { useEffect, useRef, useState } from 'react';
import { Download, FileSpreadsheet, Upload, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { surplusApi } from '@/features/dash/user/surplus';

const ACCEPT =
  '.csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel';

/**
 * Import modal: download example template + upload CSV/Excel.
 */
const SurplusImportModal = ({ open, onClose, onImported, importing, onImportFile }) => {
  const fileRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [selectedName, setSelectedName] = useState('');

  useEffect(() => {
    if (!open) {
      setSelectedName('');
      return undefined;
    }
    const onKey = (e) => {
      if (e.key === 'Escape' && !importing) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, importing, onClose]);

  if (!open) return null;

  const downloadExample = async () => {
    if (downloading || importing) return;
    setDownloading(true);
    try {
      await surplusApi.downloadImportTemplate();
      toast.success('Example file downloaded');
    } catch (err) {
      toast.error(surplusApi.getApiErrorMessage(err, 'Failed to download example file'));
    } finally {
      setDownloading(false);
    }
  };

  const onFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || importing) return;
    setSelectedName(file.name);
    await onImportFile?.(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="surplus-import-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !importing) onClose?.();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-lg">
        <div className="flex items-start justify-between gap-3 border-b border-[#E4E7EC] px-5 py-4">
          <div>
            <h3
              id="surplus-import-title"
              className="flex items-center gap-2 text-[16px] font-bold text-deep-blue"
            >
              <FileSpreadsheet className="h-4 w-4 text-primary" aria-hidden />
              Import listings
            </h3>
            <p className="mt-1 text-[13px] text-[#64748B]">
              Download the example file, fill in your products, then upload the CSV or Excel
              file.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            aria-label="Close import"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F2F4F7] disabled:opacity-60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 px-5 py-4">
          <div className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] px-4 py-3">
            <p className="text-[13px] font-semibold text-deep-blue">1. Example file</p>
            <p className="mt-1 text-[12px] text-[#64748B]">
              Includes the correct columns and sample rows for Offering and Looking For.
            </p>
            <button
              type="button"
              onClick={downloadExample}
              disabled={downloading || importing}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[#E4E7EC] bg-white px-3 py-2.5 text-[13px] font-semibold text-deep-blue hover:bg-[#F2F4F7] disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden />
              {downloading ? 'Downloading…' : 'Download example CSV'}
            </button>
          </div>

          <div className="rounded-lg border border-primary/20 bg-secondary/40 px-4 py-3">
            <p className="text-[13px] font-semibold text-deep-blue">2. Upload your file</p>
            <p className="mt-1 text-[12px] text-[#64748B]">
              Accepts <span className="font-medium">.csv</span>,{' '}
              <span className="font-medium">.xlsx</span>, or{' '}
              <span className="font-medium">.xls</span>. Duplicate supplier references are
              skipped.
            </p>
            {selectedName ? (
              <p className="mt-2 truncate font-mono text-[11px] text-[#475467]">{selectedName}</p>
            ) : null}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={importing}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2.5 text-[13px] font-semibold text-white hover:bg-[#066BB0] disabled:opacity-60"
            >
              <Upload className="h-4 w-4" aria-hidden />
              {importing ? 'Importing…' : 'Choose file to upload'}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept={ACCEPT}
              className="hidden"
              onChange={onFileChange}
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-[#E4E7EC] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            className="rounded-md border border-[#E4E7EC] px-3 py-2 text-[13px] font-semibold text-[#475467] hover:bg-[#F9FAFB] disabled:opacity-60"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SurplusImportModal;
