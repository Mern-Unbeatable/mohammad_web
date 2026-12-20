import { useT } from '@/i18n';

const ListingsMessage = ({ title, children }) => (
  <div className="rounded-xl border border-[#E4E7EC] bg-white px-6 py-10 text-center">
    <p className="text-[15px] font-semibold text-deep-blue">{title}</p>
    {children}
  </div>
);

/**
 * Shared surplus list section. Pass `renderList` for table or card layouts.
 * `renderTable` kept as alias for older call sites.
 */
const ListingsSection = ({
  title,
  loading,
  error,
  onRetry,
  items = [],
  renderList,
  renderTable,
  emptyTitle,
  emptyText,
  children,
}) => {
  const t = useT();
  const render = renderList || renderTable;

  return (
    <section className="mt-6">
      <h2 className="mb-4 text-[16px] font-bold text-deep-blue">{title}</h2>

      {loading ? (
        render({ loading: true, items: [] })
      ) : error ? (
        <ListingsMessage title={t('dash.surplus.loadError')}>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 text-[14px] font-semibold text-primary hover:underline"
          >
            {t('dash.common.tryAgain')}
          </button>
        </ListingsMessage>
      ) : items.length > 0 ? (
        render({ loading: false, items })
      ) : (
        <ListingsMessage title={emptyTitle}>
          <p className="mt-2 text-[14px] text-[#64748B]">{emptyText}</p>
        </ListingsMessage>
      )}

      {children}
    </section>
  );
};

export default ListingsSection;
