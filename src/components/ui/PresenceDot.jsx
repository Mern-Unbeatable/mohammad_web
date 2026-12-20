import { useT } from "@/i18n";

const PresenceDot = ({ online, className = "" }) => {
  const t = useT();
  return (
  <span
    className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${
      online ? "bg-green-primary" : "bg-[#D0D5DD]"
    } ${className}`.trim()}
    aria-label={online ? t("dash.common.online") : t("dash.common.offline")}
  />
  );
};

export default PresenceDot;
