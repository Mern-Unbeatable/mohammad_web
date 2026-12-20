import { panelPageTheme } from './panelPageTheme';

const PanelPageHeader = ({ title, subtitle, action, className = '', icon: Icon }) => (
  <div
    className={`flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between ${className}`}
  >
    <div className="min-w-0">
      <h1 className={`${panelPageTheme.title}${Icon ? ' flex items-center gap-2' : ''}`}>
        {Icon ? <Icon className="h-5 w-5 shrink-0 text-primary sm:h-6 sm:w-6" aria-hidden="true" /> : null}
        {title}
      </h1>
      {subtitle ? <p className={panelPageTheme.subtitle}>{subtitle}</p> : null}
    </div>
    {action ? <div className="w-full shrink-0 sm:w-auto">{action}</div> : null}
  </div>
);

export default PanelPageHeader;
