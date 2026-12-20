import BarChartCard from "@/components/data-display/BarChartCard/BarChartCard";
import { BarChartCardSkeleton } from "@/components/loader";
import { useT } from "@/i18n";
import { CHART_HEIGHT } from "../../constant/constants";

/** Yearly bar chart with a year select. */
const ActivityChart = ({ chart, loading, year, yearOptions, onYearChange }) => {
  const t = useT();
  const months = t("supplier.dashboard.months");

  return loading ? (
    <BarChartCardSkeleton />
  ) : (
    <BarChartCard
      title={t("supplier.dashboard.chartTitle")}
      series={chart.series.map((item) => ({
        ...item,
        label: item.id === "views" ? t("supplier.dashboard.views") : t("supplier.dashboard.clicks"),
      }))}
      labels={Array.isArray(months) ? months : chart.labels}
      yTicks={chart.yTicks}
      yMax={chart.yMax}
      yearValue={year}
      yearOptions={yearOptions}
      onYearChange={onYearChange}
      chartHeight={CHART_HEIGHT}
      legendPosition="bottom"
      fullWidth
      periodLabel={t("supplier.dashboard.chartPeriod")}
    />
  );
};

export default ActivityChart;
