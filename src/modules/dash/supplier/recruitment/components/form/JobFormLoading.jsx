import { Loader2 } from "lucide-react";
import { useT } from "@/i18n";

const JobFormLoading = () => {
  const t = useT();
  return (
    <div className="flex h-64 items-center justify-center rounded-xl bg-white shadow-sm">
      <Loader2 className="mr-2 h-6 w-6 animate-spin text-primary" />
      <span className="text-[14px] font-medium text-[#64748B]">{t("supplier.recruitment.loading")}</span>
    </div>
  );
};

export default JobFormLoading;
