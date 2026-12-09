import { Link } from "react-router";
import WikiEntry from "./WikiEntry";
import toSlug from "../../utils/ToSlug";
import InputField from "../InputField";
import Button from "../Button";

function WikiCategory({
  title,
  entries,
  id,
  worldSlug,
  isEditing,
  updateDraft,
  deleted,
  removeCategory,
}) {
  return (
    <article className={`border-t-2 border-main-200 `}>
      {isEditing && !deleted ? (
        <>
          <InputField
            type="List value"
            iDhtmlFor={`list-value-${id}`}
            inputName="list_value"
            required="true"
            value={title}
            color="dark"
            labelText="Category name"
            maxlength={50}
            onChange={(e) => updateDraft(id, "name", e.target.value)}
          ></InputField>
          <button
            type="button"
            onClick={() => removeCategory(id, true)}
            className="text-red-600  underline hover:text-red-800 "
            title="Remove category"
          >
            Remove
          </button>
        </>
      ) : (
        <div className={`flex items-center  justify-between `}>
          <h3
            className={`text-3xl! first-letter:capitalize ${
              deleted ? "line-through  opacity-50" : ""
            }`}
          >
            {title}
          </h3>

          {isEditing && deleted && (
            <button
              type="button"
              onClick={() => removeCategory(id, false)}
              className="text-sm text-dark-100 underline cursor-pointer"
            >
              Undo removal
            </button>
          )}
        </div>
      )}

      <ul className={`*:py-2 ${deleted ? "opacity-50" : ""}`}>
        {entries.length > 0 ? (
          entries.map((entry) => (
            <WikiEntry
              key={entry.id}
              name={entry.name}
              to={`/wiki/${worldSlug}/${toSlug(entry.name)}`}
              deleted={deleted}
            />
          ))
        ) : (
          <p
            className="p-1 rounded-[10px]
                    w-full border-2 border-dashed border-main-300 bg-main-100/20  "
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
