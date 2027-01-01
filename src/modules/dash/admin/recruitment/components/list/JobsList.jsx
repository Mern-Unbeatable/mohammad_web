import { CardSkeleton } from "@/components/loader";
import EmptyState from "@/components/ui/EmptyState";
import JobCard from "@/components/data-display/JobCard/JobCard";
import { JOB_SKELETON_COUNT, jobDetailPath } from "../../constant/constants";

/** Skeletons on first load, an empty message, or the admin job cards. */
const JobsList = ({ items, loading, deleting, onDelete }) => {
  if (loading) {
    return <CardSkeleton variant="job" count={JOB_SKELETON_COUNT} className="space-y-3" />;
  }

  if (!items.length) {
    return (
      <EmptyState
        message="No job listings found for these filters."
        className="rounded-xl border border-dashed border-[#D0D5DD] bg-white py-16"
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          variant="admin"
          detailHref={jobDetailPath(job.id)}
          onDelete={deleting ? undefined : onDelete}
        />
      ))}
    </div>
  );
};

export default JobsList;
