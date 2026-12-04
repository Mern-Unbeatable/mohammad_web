const ListingsMessage = ({ title, children }) => (
  <div className="rounded-xl border border-[#E4E7EC] bg-white px-6 py-10 text-center">
    <p className="text-[15px] font-semibold text-deep-blue">{title}</p>
    {children}
  </div>
);

const ListingsSection = ({
  title,
  loading,
  error,
  onRetry,
  items = [],
  renderTable,
  emptyTitle,
  emptyText,
  children,
}) => (
  <section className="mt-6">
    <h2 className="mb-4 text-[16px] font-bold text-deep-blue">{title}</h2>

    {loading ? (
      renderTable({ loading: true, items: [] })
    ) : error ? (
      <ListingsMessage title="Couldn't load listings">
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 text-[14px] font-semibold text-primary hover:underline"
        >
          Try again
        </button>
      </ListingsMessage>
    ) : items.length > 0 ? (
      renderTable({ loading: false, items })
    ) : (
      <ListingsMessage title={emptyTitle}>
        <p className="mt-2 text-[14px] text-[#64748B]">{emptyText}</p>
      </ListingsMessage>
    )}

    {children}
  </section>
);

export default ListingsSection;
