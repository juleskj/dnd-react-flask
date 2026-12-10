import { useState } from "react";
import ContextLink from "./ContextLink";
import AddButton from "../AddButton";
import toSlug from "../../utils/ToSlug";

function ContextLinks({
  worldSlug,
  currentSlug,
  contextLinks = [],
  onChange,
  editing = true,
  categoriesEntries = [],
}) {
  const [open, setOpen] = useState(false);

  function addLink(category, entry) {
    if (contextLinks.some((link) => link.entry_pk === entry.id)) return;

    onChange([
      ...contextLinks,
      {
        entry_pk: entry.id,
        entry_name: entry.name,
        category_name: category.name,
      },
    ]);

    setOpen(false);
  }

  function removeLink(entry_pk) {
    onChange(contextLinks.filter((link) => link.entry_pk !== entry_pk));
  }

  return (
    <div className="flex flex-col gap-4">
      {editing && (
        <AddButton
          css="col-span-2 lg:min-w-full"
          btnText="add context"
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          icon={open ? "xmark" : "add"}
        />
      )}

      <div className="sticky md:grid md:grid-cols-2 lg:grid-cols-2 flex flex-col gap-2 ">
        {contextLinks.map((link, i) => (
          <ContextLink
            editing={editing}
            key={link.entry_pk}
            categori={link.category_name}
            worldSlug={worldSlug}
            contextSlug={link}
            onRemove={() => removeLink(link.entry_pk)}
          />
        ))}
      </div>

      {open && editing && (
        <div className="rounded-[10px] border-2 border-main-300 p-2">
          {categoriesEntries.length > 0 ? (
            categoriesEntries.map((category) => (
              <details key={category.id} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between py-1 [&::-webkit-details-marker]:hidden">
                  <p>{category.name}</p>

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 640 640"
                    className="h-5 w-5 transition-transform duration-300 group-open:rotate-180 text-dark-100"
                    aria-hidden="true"
                  >
                    <path
                      fill="currentColor"
                      d="M297.4 470.6C309.9 483.1 330.2 483.1 342.7 470.6L534.7 278.6C547.2 266.1 547.2 245.8 534.7 233.3L320 402.7L150.6 233.4C138.1 220.9 117.8 220.9 105.3 233.4L297.3 470.7z"
                    />
                  </svg>
                </summary>

                <ul className="pl-4">
                  {category.entries
                    .filter((entry) => toSlug(entry.name) !== currentSlug)
                    .map((entry) => (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() => addLink(category, entry)}
                          disabled={contextLinks.some(
                            (link) => link.entry_pk === entry.id,
                          )}
                          className="py-1 disabled:opacity-40"
                        >
                          {entry.name}
                        </button>
                      </li>
                    ))}
                </ul>
              </details>
            ))
          ) : (
            <p>no other entries available yet</p>
          )}
        </div>
      )}
    </div>
  );
}

export default ContextLinks;
