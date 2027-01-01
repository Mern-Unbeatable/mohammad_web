import Pagination from "@/components/common/Pagination/Pagination";
import { GeneralToolbar } from "@/modules/dash/user/general";
import PanelPage from "@/components/layout/PanelPage";
import PostsGrid from "../components/list/PostsGrid";
import DeletePostModal from "../components/list/DeletePostModal";
import ErrorBanner from "../components/common/ErrorBanner";
import { useEffect, useState } from "react";
import { useAdminGeneral } from "../hooks/useAdminGeneral";
import { useAdminGeneralCategories } from "../hooks/useAdminGeneralCategories";
import CategoryManageModal from "../components/list/CategoryManageModal";

const AdminGeneralView = () => {
  const general = useAdminGeneral();
  const categories = useAdminGeneralCategories();
  const [manageOpen, setManageOpen] = useState(false);

  useEffect(() => {
    if (!categories.loaded) return;
    if (general.category !== "All" && !categories.items.includes(general.category)) {
      general.changeCategory("All");
    }
  }, [categories.loaded, categories.items, general.category, general.changeCategory]);

  return (
    <PanelPage>
      <GeneralToolbar
        category={general.category}
        onCategoryChange={general.changeCategory}
        categories={["All", ...categories.items]}
        onManageCategories={() => setManageOpen(true)}
        activeView="browse"
        showBrowse={false}
        showMyPost={false}
        showCreatePost={false}
      />

      <CategoryManageModal
        open={manageOpen}
        list={categories}
        onClose={() => setManageOpen(false)}
        onRenamed={(from, to) => general.replaceCategory(from, to)}
        onDeleted={(name) => general.replaceCategory(name, "All")}
      />

      {general.error ? <ErrorBanner>{general.error}</ErrorBanner> : null}

      <PostsGrid
        items={general.items}
        loading={general.loading}
        deleting={general.deleting}
        onDelete={general.requestDelete}
      />

      <Pagination
        page={general.page}
        totalPages={general.totalPages}
        onPageChange={general.changePage}
        className="mt-2"
      />

      <DeletePostModal
        post={general.pendingDelete}
        deleting={general.deleting}
        onClose={general.cancelDelete}
        onConfirm={general.confirmDelete}
      />
    </PanelPage>
  );
};

export default AdminGeneralView;
