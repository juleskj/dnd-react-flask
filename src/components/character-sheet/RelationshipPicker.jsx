import { useState } from "react";
import AddButton from "../AddButton";

function RelationshipPicker({
  items = [],
  selectedItems = [],
  unavailableItems = [],
  onChange,
  onRemove,
  canRemove = () => true,
  itemId,
  itemName,
  buttonText = "Add",
  emptyText = "Nothing available yet.",
  selectedEmptyText = "Pick from the list to add this character to more campaigns.",
  endpoint = "/api/charcter-in-campaign",
  getBody,
  title = "title for relationship",
  onlyOnePick = false,
}) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(null);

  async function addItem(item) {
    const id = item[itemId];

    const alreadyAdded = selectedItems.some(
      (existing) => existing[itemId] === id,
    );

    const unavailable = unavailableItems.some(
      (existing) => existing[itemId] === id,
    );

    if (alreadyAdded || adding !== null) return;

    setAdding(id);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(getBody(item)),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not add item");
      }

      onChange([...selectedItems, item]);
      setOpen(false);
    } catch (error) {
      console.error("Error adding item:", error);
    } finally {
      setAdding(null);
    }
  }

  return (
    <div className="flex flex-col  gap-2 ">
      {(!onlyOnePick || selectedItems.length === 0) && (
        <>
          <h3 className="first-letter:capitalize text-xl!">{title}:</h3>
          <AddButton
            css="col-span-2 lg:min-w-full "
            btnText={buttonText}
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            icon={open ? "xmark" : "add"}
          />
        </>
      )}
      {/* Available items */}
      {open && (
        <div className="flex flex-col gap-y-2 rounded-[10px] border-2 border-main-300 p-2">
          {items.length > 0 ? (
            <ul className="flex flex-col ">
              {items.map((item) => {
                const id = item[itemId];

                const alreadyAdded = selectedItems.some(
                  (existing) => existing[itemId] === id,
                );

                const unavailable = unavailableItems.some(
                  (existing) => existing[itemId] === id,
                );

                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => addItem(item)}
                      disabled={alreadyAdded || unavailable || adding !== null}
                      className="w-full py-2 text-left disabled:opacity-40"
                    >
                      {item[itemName]}

                      {alreadyAdded
                        ? " (added)"
                        : unavailable
                          ? " (another item is already in this campaign)"
                          : adding === id
                            ? " (adding...)"
                            : ""}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p>{emptyText}</p>
          )}
        </div>
      )}
      {/* Already selected items */}
      <div className="flex flex-col gap-2">
        {selectedItems.length > 0 ? (
          selectedItems.map((item) => (
            <div
              key={item[itemId]}
              className="rounded-[10px] border-2 border-main-300 p-3 text-dark-100 flex flex-row justify-between items-center"
            >
              {item[itemName]}

              {onRemove && canRemove(item) && (
                <button
                  type="button"
                  onClick={() => onRemove(item[itemId])}
                  aria-label={`Remove ${item[itemName]}`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 640 640"
                    className="w-5 h-5 ml-8 cursor-pointer"
                    aria-hidden="true"
                  >
                    <path
                      fill="currentColor"
                      d="M183.1 137.4C170.6 124.9 150.3 124.9 137.8 137.4C125.3 149.9 125.3 170.2 137.8 182.7L275.2 320L137.9 457.4C125.4 469.9 125.4 490.2 137.9 502.7C150.4 515.2 170.7 515.2 183.2 502.7L320.5 365.3L457.9 502.6C470.4 515.1 490.7 515.1 503.2 502.6C515.7 490.1 515.7 469.8 503.2 457.3L365.8 320L503.1 182.6C515.6 170.1 515.6 149.8 503.1 137.3C490.6 124.8 470.3 124.8 457.8 137.3L320.5 274.7L183.1 137.4z"
                    />
                  </svg>
                </button>
              )}
            </div>
          ))
        ) : (
          <p className={` ${open ? "hidden" : "block"} text-sm! text-main-200`}>
            {selectedEmptyText}
          </p>
        )}
      </div>
    </div>
  );
}

export default RelationshipPicker;
