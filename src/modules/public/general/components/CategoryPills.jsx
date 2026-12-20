import { GENERAL_CATEGORY_OPTIONS } from '@/features/dash/user/general';
import { useT } from '@/i18n';

const LABEL_KEYS = {
  All: 'general.categories.all',
  News: 'general.categories.news',
  Document: 'general.categories.document',
};

const CategoryPills = ({ value, onChange }) => {
  const t = useT();
  return (
  <div className="flex flex-wrap gap-2">
    {GENERAL_CATEGORY_OPTIONS.map((option) => {
      const active = option === value;
      return (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
            active
              ? 'bg-primary text-white'
              : 'bg-white text-[#475467] ring-1 ring-[#E4E7EC] hover:bg-[#F9FAFB]'
          }`}
        >
          {LABEL_KEYS[option] ? t(LABEL_KEYS[option]) : option}
        </button>
      );
    })}
  </div>
  );
};

export default CategoryPills;
