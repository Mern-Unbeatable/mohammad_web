import { Link } from "react-router";
import { Eye, Package, Trash2 } from "lucide-react";
import Pagination from "@/components/common/Pagination/Pagination";
import PanelPage from "@/components/layout/PanelPage";
import PanelPageHeader from "@/components/layout/PanelPageHeader";
import { SearchInput, Select } from "@/components/form-controls";
import Skeleton from "@/components/loader/common/Skeleton";
import { useAdminSurplus } from "../hooks/useAdminSurplus";

const STATUS_OPTIONS = [
  { label: "Active", value: "ACTIVE" },
  { label: "Expired", value: "EXPIRED" },
  { label: "Fulfilled", value: "FULFILLED" },
  { label: "Removed", value: "REMOVED" },
  { label: "All statuses", value: "" },
];

const TABLE_SKELETON_ROWS = 6;

const SurplusTableSkeleton = () => (
  <div
    className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white"
    aria-busy="true"
    aria-label="Loading surplus listings"
  >
    <table className="min-w-full text-left text-[13px]">
      <thead className="bg-[#F9FAFB] text-[11px] uppercase tracking-wide text-[#98A2B3]">
        <tr>
          <th className="px-4 py-3 font-semibold">Product</th>
          <th className="px-4 py-3 font-semibold">Kind</th>
          <th className="px-4 py-3 font-semibold">Price</th>
          <th className="px-4 py-3 font-semibold">Status</th>
          <th className="px-4 py-3 text-right font-semibold">Actions</th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: TABLE_SKELETON_ROWS }, (_, i) => (
          <tr key={i} className="border-t border-[#EEF2F6]">
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">
                <Skeleton className="h-12 w-12 shrink-0" rounded="lg" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-40 max-w-full" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            </td>
            <td className="px-4 py-3">
              <Skeleton className="h-3.5 w-16" />
            </td>
            <td className="px-4 py-3">
              <Skeleton className="h-3.5 w-14" />
            </td>
            <td className="px-4 py-3">
              <Skeleton className="h-5 w-16" rounded="full" />
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center justify-end gap-1">
                <Skeleton className="h-8 w-8" rounded="md" />
                <Skeleton className="h-8 w-8" rounded="md" />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const AdminSurplusView = () => {
  const market = useAdminSurplus();

  return (
    <PanelPage>
      <PanelPageHeader
        title="Surplus listings"
        subtitle="Review and moderate surplus & expiring product listings."
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_200px]">
        <SearchInput
          value={market.search}
          onChange={(e) => {
            market.setSearch(e.target.value);
            market.changePage(1);
          }}
          placeholder="Search surplus listings…"
        />
        <Select
          value={market.status}
          onChange={(e) => market.setStatus(e.target.value)}
          aria-label="Filter by status"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      {market.error ? (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {market.error}
        </div>
      ) : null}

      {market.loading ? (
        <SurplusTableSkeleton />
      ) : market.items.length === 0 ? (
        <p className="text-[14px] text-[#64748B]">No surplus listings found.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white">
          <table className="min-w-full text-left text-[13px]">
            <thead className="bg-[#F9FAFB] text-[11px] uppercase tracking-wide text-[#98A2B3]">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Kind</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {market.items.map((item) => (
                <tr key={item.id} className="border-t border-[#EEF2F6]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#E4E7EC] bg-[#F9FAFB]">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#98A2B3]">
                            <Package className="h-5 w-5" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link
                          to={`/admin/surplus/${item.id}`}
                          className="line-clamp-1 font-semibold text-deep-blue hover:text-primary"
                        >
                          {item.title}
                        </Link>
                        <p className="truncate text-[11px] text-[#98A2B3]">
                          {item.owner?.name}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#475467]">{item.kind}</td>
                  <td className="px-4 py-3 text-[#475467]">{item.priceLabel}</td>
                  <td className="px-4 py-3 text-[#475467]">{item.statusLabel}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/admin/surplus/${item.id}`}
                        aria-label={`View ${item.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-primary hover:bg-secondary"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => market.requestDelete(item.id)}
                        disabled={market.deleting}
                        aria-label={`Remove ${item.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={market.page}
        totalPages={market.totalPages}
        onPageChange={market.changePage}
        className="mt-4"
      />

      {market.pendingDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-lg">
            <h3 className="text-[16px] font-bold text-deep-blue">Remove listing?</h3>
            <p className="mt-2 text-[14px] text-[#64748B]">
              “{market.pendingDelete.title}” will be marked removed.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={market.cancelDelete}
                disabled={market.deleting}
                className="rounded-md border border-[#E4E7EC] px-3 py-2 text-[13px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={market.confirmDelete}
                disabled={market.deleting}
                className="rounded-md bg-red-600 px-3 py-2 text-[13px] font-semibold text-white"
              >
                {market.deleting ? "Removing…" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </PanelPage>
  );
};

export default AdminSurplusView;
