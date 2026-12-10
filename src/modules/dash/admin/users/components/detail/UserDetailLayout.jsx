/**
 * Body of the admin user page, below the profile hero.
 *
 * - below `xl`: account controls first, then activity, then the reference cards
 *   (subscription, contact, payments), so the admin actions are never buried;
 * - from `xl`: activity fills the flexible left column; account controls and the
 *   reference cards stack in a fixed-width right column.
 */
const UserDetailLayout = ({ account, activity, aside }) => (
  <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px] xl:grid-rows-[auto_1fr] xl:items-start xl:gap-6 2xl:grid-cols-[minmax(0,1fr)_400px]">
    <div className="order-1 xl:col-start-2 xl:row-start-1">{account}</div>
    <div className="order-2 min-w-0 xl:col-start-1 xl:row-span-2 xl:row-start-1">{activity}</div>
    <div className="order-3 space-y-4 xl:col-start-2 xl:row-start-2">{aside}</div>
  </div>
);

export default UserDetailLayout;
