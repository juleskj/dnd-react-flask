import { useState } from "react";
import Button from "../../components/Button";
import InputField from "../../components/InputField";
import EntryDetail from "../../components/wiki/EntryDetail";

function EntryDetailList({ details, onChange, editing }) {
  const [listTitle, setListTitle] = useState("");
  const [listValue, setListValue] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    const trimmedListTitle = listTitle.trim();
    const trimmedListValue = listValue.trim();

    if (!trimmedListTitle || !trimmedListValue) return;

    // Check for duplicate titles
    const duplicate = details.some(
      (detail) =>
        detail.title.trim().toLowerCase() === trimmedListTitle.toLowerCase(),
    );

    if (duplicate) {
      setError(
        "A detail with this title already exists. Please choose another title.",
      );
      return;
    }

    setError("");
    addEntryList(trimmedListTitle, trimmedListValue);

    setListTitle("");
    setListValue("");
  }

  function addEntryList(title, value) {
    onChange([
      ...details,
      {
        detail_pk: crypto.randomUUID().replaceAll("-", ""),
        title,
        value,
      },
    ]);
  }

  function remove(detail_pk) {
    onChange(details.filter((d) => d.detail_pk !== detail_pk));
  }

  if (!editing && details.length === 0) return null;

  return (
    <section className="flex flex-col gap-3 [&_span]:inline-block [&_span]:first-letter:uppercase [&_span]:text-xl [&_p]:underline">
      <h2>Quick details</h2>

      {editing && (
        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="py-2 grid grid-cols-2 gap-2">
            <InputField
              onChange={(e) => {
                setListTitle(e.target.value);
                setError("");
              }}
              type="text"
              iDhtmlFor="list-title"
              inputName="list_title"
              labelText="Detail:"
              required={true}
              value={listTitle}
              color="dark"
            />

            <InputField
              onChange={(e) => setListValue(e.target.value)}
              type="text"
              iDhtmlFor="list-value"
              inputName="list_value"
              labelText="Value:"
              required={true}
              value={listValue}
              color="dark"
            />
          </div>

          {error && <p className="text-red-600 no-underline pb-4">{error}</p>}

          <Button buttonText="add detail" center={false} />
        </form>
      )}

      <ul className="flex flex-col gap-2 pt-2">
        {details.map((listItem) => (
          <EntryDetail
            key={listItem.detail_pk}
            listItem={listItem}
            remove={editing ? remove : undefined}
            editing={editing}
          />
        ))}
      </ul>
    </section>
  );
}

export default EntryDetailList;
