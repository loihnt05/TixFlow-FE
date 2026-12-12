/**
 * Reusable loading skeletons that mirror the real page layouts so the page does not
 * jump when content arrives. They are used by the route-level `loading.tsx` files and
 * by client components that fetch data after mount.
 */
export {
  EventCardSkeleton,
  EventGridSkeleton,
  HomeSkeleton,
  EventsListSkeleton,
  EventDetailSkeleton,
} from "./event-skeletons";
export {
  ArticleCardSkeleton,
  ArticleGridSkeleton,
  ArticlesListSkeleton,
  ArticleDetailSkeleton,
} from "./article-skeletons";
export {
  TableSkeleton,
  DashboardSkeleton,
  FormPageSkeleton,
  ProfileSkeleton,
  AccountOutletSkeleton,
  PageSkeleton,
  AuthLoadingSkeleton,
} from "./workspace-skeletons";
