import { Link, useLocation } from "react-router";
import fromSlug from "../../utils/FromSlug";

export default function Breadcrumb() {
  const { pathname, search } = useLocation();
  const parts = pathname.split("/").filter(Boolean);

  const searchParams = new URLSearchParams(search);
  const campaignId = searchParams.get("campaign_id");

  if (parts.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-8">
      <ol className="flex flex-wrap items-center justify-start gap-2">
        {parts.map((part, i) => {
          const isLast = i === parts.length - 1;
          const decodedPart = decodeURIComponent(part);

          const to = {
            pathname: "/" + parts.slice(0, i + 1).join("/"),
            search: campaignId ? `?campaign_id=${campaignId}` : "",
          };

          return (
            <li key={to.pathname} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}

              {isLast ? (
                <span className="text-base font-sans" aria-current="page">
                  {fromSlug(decodedPart)}
                </span>
              ) : (
                <Link className="underline" to={to}>
                  {fromSlug(decodedPart)}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
