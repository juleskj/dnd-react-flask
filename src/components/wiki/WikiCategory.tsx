import { Link } from "react-router";
import WikiEntry from "./WikiEntry";
import toSlug from "../../utils/ToSlug";

type Entry = { id: string; name: string; slug: string };

function WikiCategory({
  title,
  worldSlug,
  entries,
  key,
}: {
  title: string;
  worldSlug: string;
  entries: Entry[];
  key?: string;
}) {
  return (
    <article key={key} className="border-t-2 border-main-200">
      <h3 className="text-3xl! first-letter:capitalize">{title}</h3>
      <ul className="*:py-1">
        {entries.length > 0 ? (
          entries.map((entry) => (
            <WikiEntry
              key={entry.id}
              name={entry.name}
              to={`/wiki/${worldSlug}/${toSlug(entry.name)}`}
            />
          ))
        ) : (
          <p
            className="p-1 rounded-[10px]
                    w-full border-2 border-dashed border-main-300 bg-main-100/20 "
          >
            Empty category
          </p>
        )}
        {}
      </ul>
    </article>
  );
}

export default WikiCategory;
