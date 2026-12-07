import { Link } from "react-router";
import Avatar from "@/components/ui/Avatar";
import { userDetailPath } from "@/modules/dash/admin/users";

/** Supplier who owns the advertisement; links to their admin user page when the id is known. */
const SupplierCell = ({ row }) => {
  const content = (
    <>
      <Avatar
        src={row.supplierAvatar}
        alt={row.supplierName}
        initials={row.supplierInitials}
        size="sm"
        className="!h-8 !w-8 shrink-0"
      />
      <div className="min-w-0">
        <p
          className={`truncate text-[13px] font-semibold text-deep-blue ${
            row.supplierId ? "group-hover:text-primary group-hover:underline" : ""
          }`}
        >
          {row.supplierName}
        </p>
        {row.supplierCompany && row.supplierCompany !== row.supplierName ? (
          <p className="mt-0.5 truncate text-[12px] text-[#64748B]">{row.supplierCompany}</p>
        ) : null}
      </div>
    </>
  );

  if (!row.supplierId) return <div className="flex items-center gap-2.5">{content}</div>;

  return (
    <Link
      to={userDetailPath(row.supplierId)}
      aria-label={`Open ${row.supplierName}`}
      className="group flex items-center gap-2.5"
    >
      {content}
    </Link>
  );
};

export default SupplierCell;
