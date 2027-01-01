import Pagination from "@/components/common/Pagination/Pagination";
import PanelPage from "@/components/layout/PanelPage";
import PanelPageHeader from "@/components/layout/PanelPageHeader";
import CategoryFilter from "../components/list/CategoryFilter";
import ListingsGrid from "../components/list/ListingsGrid";
import DeleteListingModal from "../components/list/DeleteListingModal";
import ErrorBanner from "../components/common/ErrorBanner";
import { useEffect, useState } from "react";
import { useAdminListings } from "../hooks/useAdminListings";
import { useAdminMarketplaceCategories } from "../hooks/useAdminMarketplaceCategories";
import CategoryManageModal from "@/modules/dash/admin/general/components/list/CategoryManageModal";

const AdminMarketplaceView = () => {
  const market = useAdminListings();
  const categories = useAdminMarketplaceCategories();
  const [manageOpen, setManageOpen] = useState(false);

  useEffect(() => {
    if (!categories.loaded) return;
    if (market.category !== "All" && !categories.items.includes(market.category)) {
      market.changeCategory("All");
    }
  }, [categories.loaded, categories.items, market.category, market.changeCategory]);

  return (
    <PanelPage>
      <PanelPageHeader
        title="Marketplace"
        subtitle="Manage listings, sellers, transactions and commissions."
      />

      <CategoryFilter
        value={market.category}
        onChange={market.changeCategory}
        categories={["All", ...categories.items]}
        onManageCategories={() => setManageOpen(true)}
      />

      <CategoryManageModal
        open={manageOpen}
        list={categories}
        title="Marketplace categories"
        placeholder="e.g. Microscopy"
        deleteDescription={(name) =>
          `Remove ${name} from the marketplace filters. Existing listings keep their current category.`
        }
        onClose={() => setManageOpen(false)}
        onRenamed={(from, to) => market.replaceCategory(from, to)}
        onDeleted={(name) => market.replaceCategory(name, "All")}
      />

      {market.error ? <ErrorBanner>{market.error}</ErrorBanner> : null}

      <ListingsGrid
        items={market.items}
        loading={market.loading}
        deleting={market.deleting}
        onDelete={market.requestDelete}
      />

      <Pagination
        page={market.page}
        totalPages={market.totalPages}
        onPageChange={market.changePage}
        className="mt-2"
      />

      <DeleteListingModal
        listing={market.pendingDelete}
        deleting={market.deleting}
        onClose={market.cancelDelete}
        onConfirm={market.confirmDelete}
      />
    </PanelPage>
  );
};

export default AdminMarketplaceView;
