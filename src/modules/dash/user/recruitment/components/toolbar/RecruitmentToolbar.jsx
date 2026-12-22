import { Link } from "react-router";
import { Briefcase, List } from "lucide-react";
import ScrollRow from "@/components/common/scrolls/ScrollRow";
import { SearchInput } from "@/components/form-controls";
import CountBadge from "@/components/ui/CountBadge";
import { knownLabel, useT } from "@/i18n";
import { levels } from "@/modules/dash/user/data/recruitment";
import { SEARCH_MAX_LENGTH } from "@/shared/utils/urlFilters";
import FilterSelect from "./FilterSelect";

const actionBtn =
  "inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-[12px] font-semibold transition-colors";

const chip =
  "shrink-0 snap-start whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30";

const RecruitmentToolbar = ({
  query,
  onQueryChange,
  level,
  onLevelChange,
  employmentType,
  employmentOptions,
  onEmploymentTypeChange,
  workplaceType,
  workplaceOptions,
  onWorkplaceTypeChange,
  /** Replaces the built-in filters after the search box. */
  filters,
  activeView = "browse",
  basePath = "/recruitment",
  showTitle = true,
  showActions = true,
  newApplications = 0,
}) => {
  const t = useT();
  return (
    <div className="space-y-4">
      {(showTitle || showActions) && (
        <div className="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-start lg:justify-between">
          {showTitle ? (
            <div className="min-w-0">
              <h1 className="flex items-center gap-1.5 text-base font-bold text-deep-blue sm:gap-2 sm:text-2xl lg:text-[32px]">
                <Briefcase
                  className="h-4 w-4 shrink-0 text-primary sm:h-5 sm:w-5 lg:h-7 lg:w-7"
                  aria-hidden="true"
                />
                <span className="truncate sm:whitespace-normal">{t("dash.recruitment.title")}</span>
              </h1>
              <p className="mt-1 text-[11px] leading-snug text-[#64748B] sm:text-xs md:text-sm">
                {t("dash.recruitment.subtitle")}
              </p>
            </div>
          ) : (
            <div />
          )}

          {showActions ? (
            <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap sm:gap-2">
              <Link
                to={basePath}
                aria-current={activeView === "browse" ? "page" : undefined}
                className={`${actionBtn} justify-center text-xs sm:text-sm ${
                  activeView === "browse"
                    ? "bg-secondary text-primary border border-primary/10 hover:bg-secondary/90"
                    : "border border-primary/30 text-primary hover:bg-secondary"
                }`}
              >
                <Briefcase className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t("dash.recruitment.public")}</span>
              </Link>
              <Link
                to={`${basePath}/my-jobs`}
                aria-current={activeView === "mine" ? "page" : undefined}
                aria-label={
                  newApplications
                    ? t(newApplications === 1 ? "dash.recruitment.mineNew_one" : "dash.recruitment.mineNew_other", { count: newApplications })
                    : undefined
                }
                className={`relative ${actionBtn} justify-center text-xs sm:text-sm ${
                  activeView === "mine"
                    ? "bg-green-secondary text-green-primary"
                    : "border border-green-primary/30 text-green-primary hover:bg-green-secondary"
                }`}
              >
                <List className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t("dash.recruitment.mine")}</span>
                <CountBadge
                  count={newApplications}
                  className="absolute -right-2 -top-2"
                />
              </Link>
            </div>
          ) : null}
        </div>
      )}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput
          variant="pill"
          className="min-w-0 flex-1 text-sm sm:text-base"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          maxLength={SEARCH_MAX_LENGTH}
          placeholder={t("dash.recruitment.search")}
        />

        {filters ? (
          <div className="min-w-0 lg:max-w-[55%]">{filters}</div>
        ) : onEmploymentTypeChange && onWorkplaceTypeChange ? (
          <div className="min-w-0 lg:max-w-[55%]">
            <ScrollRow
              ariaLabel={t("dash.recruitment.filters")}
              className="snap-x gap-1.5 px-0.5 py-0.5 sm:gap-2 lg:justify-end"
            >
              <FilterSelect
                label={t("dash.recruitment.employment")}
                allLabel={t("dash.recruitment.allJobs")}
                options={employmentOptions}
                value={employmentType}
                onChange={onEmploymentTypeChange}
                optionLabel={(option) => knownLabel(t, "dash.recruitment.employmentTypes", option)}
              />
              <FilterSelect
                label={t("dash.recruitment.workplace")}
                allLabel={t("dash.recruitment.allWorkplaces")}
                options={workplaceOptions}
                value={workplaceType}
                onChange={onWorkplaceTypeChange}
                optionLabel={(option) => knownLabel(t, "dash.recruitment.workplaces", option)}
              />
              <FilterSelect
                label={t("dash.recruitment.level")}
                allLabel={t("dash.recruitment.allLevels")}
                options={levels}
                value={level}
                onChange={onLevelChange}
                optionLabel={(option) => knownLabel(t, "dash.recruitment.levels", option)}
              />
            </ScrollRow>
          </div>
        ) : (
          <div className="min-w-0 lg:max-w-[55%]">
            <ScrollRow
              ariaLabel={t("dash.recruitment.level")}
              className="snap-x gap-1.5 px-0.5 py-0.5 sm:gap-2 sm:flex-wrap sm:overflow-visible lg:justify-end"
            >
              {levels.map((item) => {
                const isActive = level === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isActive}
                    onClick={(event) => {
                      event.currentTarget.scrollIntoView({
                        behavior: "smooth",
                        block: "nearest",
                        inline: "center",
                      });
                      onLevelChange(item);
                    }}
                    className={`${chip} whitespace-nowrap text-xs sm:text-sm ${
                      isActive
                        ? "bg-[#E67E22] text-white"
                        : "border border-[#E4E7EC] bg-white text-[#475467] hover:border-[#D0D5DD]"
                    }`}
                  >
                    {knownLabel(t, "dash.recruitment.levels", item)}
                  </button>
                );
              })}
            </ScrollRow>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecruitmentToolbar;
