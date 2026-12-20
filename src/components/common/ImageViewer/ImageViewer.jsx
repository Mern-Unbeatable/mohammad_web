import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useBodyScrollLock } from "@/shared/hooks/useBodyScrollLock";
import { useT } from "@/i18n";

/** Full-screen image overlay; closes on Escape, backdrop click or the X button. */
const ImageViewer = ({ images, index = 0, onChange, onClose, alt = "" }) => {
  const t = useT();
  const count = images.length;
  const go = (step) => onChange?.((index + step + count) % count);

  useBodyScrollLock();

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
      if (count > 1 && event.key === "ArrowLeft")
        onChange?.((index - 1 + count) % count);
      if (count > 1 && event.key === "ArrowRight")
        onChange?.((index + 1) % count);
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
    };
  }, [count, index, onChange, onClose]);

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md motion-safe:animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={
        count > 1
          ? t("dash.marketplace.imageOf", { index: index + 1, count })
          : alt || t("dash.marketplace.image")
      }
    >
      <img
        src={images[index]}
        alt={alt}
        className="max-h-[85vh] max-w-full rounded-lg object-contain motion-safe:animate-fade-in-up"
        onClick={(event) => event.stopPropagation()}
      />
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
        aria-label={t("dash.marketplace.closeImage")}
      >
        <X className="h-5 w-5" />
      </button>
      {count > 1 ? (
        <>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              go(-1);
            }}
            className="absolute left-3 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label={t("dash.marketplace.prevImage")}
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              go(1);
            }}
            className="absolute right-3 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label={t("dash.marketplace.nextImage")}
          >
            <ChevronRight className="h-6 w-6" />
          </button>
          <p className="absolute bottom-4 rounded-full bg-black/50 px-3 py-1 text-[13px] text-white">
            {index + 1} / {count}
          </p>
        </>
      ) : null}
    </div>
  );
};

export default ImageViewer;
