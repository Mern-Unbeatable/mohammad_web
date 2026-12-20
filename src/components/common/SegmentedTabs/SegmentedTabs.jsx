/** Pill-style segmented tabs — matches DataTable toolbar tabs. */
const SegmentedTabs = ({
  tabs = [],
  activeTab,
  onTabChange,
  standalone = false,
  className = '',
  ariaLabel,
  mobileGrid = false,
}) => (
  <div
    className={`${
      mobileGrid
        ? 'grid w-full grid-cols-2 gap-1.5 sm:inline-flex sm:w-fit sm:max-w-full sm:shrink-0 sm:flex-wrap sm:gap-0'
        : 'inline-flex w-fit max-w-full shrink-0 flex-wrap'
    } items-center rounded-lg p-1 ${
      standalone ? 'bg-white' : 'bg-[#F3F4F6]'
    } ${className}`}
    role="tablist"
    aria-label={ariaLabel}
  >
    {tabs.map((tab) => {
      const isActive = tab.id === activeTab;
      const Icon = tab.icon;
      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={isActive}
          onClick={() => onTabChange?.(tab.id)}
          className={`${Icon || mobileGrid ? 'inline-flex items-center gap-2 ' : ''}${
            mobileGrid
              ? `justify-center whitespace-nowrap max-sm:min-w-0 max-sm:border max-sm:px-2 ${
                  isActive ? 'max-sm:border-primary' : 'max-sm:border-[#E4E7EC] max-sm:bg-white'
                } `
              : ''
          }rounded-md px-3 py-2 text-sm font-medium transition-colors sm:px-4 ${
            isActive
              ? 'bg-primary text-white'
              : 'bg-transparent text-deep-blue hover:bg-white/80'
          }`}
        >
          {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden />}
          {tab.label}
        </button>
      );
    })}
  </div>
);

export default SegmentedTabs;
