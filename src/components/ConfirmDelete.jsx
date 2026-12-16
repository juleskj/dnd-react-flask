import Button from "./Button";

function ConfirmDelete({ isOpen, deleteText, onDelete, setIsOpen }) {
  return (
    <>
      {isOpen && (
        <div
          className="text-center grid place-content-center gap-2 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
               bg-red-200 text-red-800  w-160 rounded-[10px] border-2 border-red-800 z-50 py-10"
        >
          <h2 className="text-5xl! py-3 first-letter:uppercase">
            Are you sure?
          </h2>
          <p className="text-2xl! first-letter:uppercase">{deleteText}?</p>
          <p className="text-3xl! underline first-letter:uppercase">
            this action cannot be undone.
          </p>
          <div className="flex gap-4 justify-center pt-6">
            <Button
              color="red"
              buttonText="Delete"
              onClick={() => onDelete()}
              aria-label="Open menu"
              aria-expanded={isOpen}
            ></Button>
            <Button
              onClick={() => setIsOpen(false)}
              aria-label="Open menu"
              aria-expanded={isOpen}
              color="whiteRed"
              buttonText="Cancel"
            ></Button>
          </div>
        </div>
      )}
    </>
  );
}

export default ConfirmDelete;
