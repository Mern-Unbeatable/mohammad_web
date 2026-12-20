import { useEffect, useRef, useState } from 'react';
import { Download, FileSpreadsheet, Upload, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { surplusApi } from '@/features/dash/user/surplus';
import { uiText, useT } from '@/i18n';

const ACCEPT =
  '.csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel';

/**
 * Import modal: download example template + upload CSV/Excel.
 */
const SurplusImportModal = ({ open, onClose, onImported, importing, onImportFile }) => {
  const t = useT();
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
      toast.success(uiText('dash.surplus.exampleDownloaded'));
    } catch (err) {
      toast.error(surplusApi.getApiErrorMessage(err, uiText('dash.surplus.exampleFailed')));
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
              {t('dash.surplus.importTitle')}
            </h3>
            <p className="mt-1 text-[13px] text-[#64748B]">
              {t('dash.surplus.importHint')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            aria-label={t('dash.surplus.closeImport')}
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F2F4F7] disabled:opacity-60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 px-5 py-4">
          <div className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] px-4 py-3">
            <p className="text-[13px] font-semibold text-deep-blue">{t('dash.surplus.exampleFile')}</p>
            <p className="mt-1 text-[12px] text-[#64748B]">
              {t('dash.surplus.exampleHint')}
            </p>
            <button
              type="button"
              onClick={downloadExample}
              disabled={downloading || importing}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[#E4E7EC] bg-white px-3 py-2.5 text-[13px] font-semibold text-deep-blue hover:bg-[#F2F4F7] disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden />
              {downloading ? t('dash.surplus.downloading') : t('dash.surplus.downloadExample')}
            </button>
          </div>

          <div className="rounded-lg border border-primary/20 bg-secondary/40 px-4 py-3">
            <p className="text-[13px] font-semibold text-deep-blue">{t('dash.surplus.uploadFile')}</p>
            <p className="mt-1 text-[12px] text-[#64748B]">
              {t('dash.surplus.uploadHint')}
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
              {importing ? t('dash.surplus.importing') : t('dash.surplus.chooseFile')}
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
            {t('dash.common.close')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SurplusImportModal;
