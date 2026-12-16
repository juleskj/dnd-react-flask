import AddButton from "../AddButton";
import UploadImg from "../UploadImg";

const MAX_TEXT = 10000;

function AddWikiBlock({
  blocks = [],
  onChange,
  imageFiles,
  setImageFiles,
  editing = true,
}) {
  function addBlock(type) {
    const block = {
      block_pk: crypto.randomUUID().replaceAll("-", ""),
      type,
      content: "",
      ...(type === "image" && { fileName: null }),
    };

    const updatedBlocks = [...blocks, block].map((block, index) => ({
      ...block,
      order: String(index),
    }));

    onChange(updatedBlocks);
  }

  function updateBlock(block_pk, changes) {
    onChange(
      blocks.map((block) =>
        block.block_pk === block_pk ? { ...block, ...changes } : block,
      ),
    );
  }

  function removeBlock(block_pk) {
    const updatedBlocks = blocks
      .filter((block) => block.block_pk !== block_pk)
      .map((block, index) => ({
        ...block,
        order: String(index),
      }));

    onChange(updatedBlocks);

    setImageFiles((prev) => {
      const { [block_pk]: _removed, ...rest } = prev;
      return rest;
    });
  }

  function setBlockImage(block_pk, file) {
    setImageFiles((prev) => ({ ...prev, [block_pk]: file }));
    updateBlock(block_pk, { fileName: file?.name ?? null });
  }

  return (
    <div className="flex flex-col gap-4">
      {blocks.map((block) => (
        <div key={block.block_pk} className="flex flex-col ">
          {block.type === "text" ? (
            editing ? (
              <>
                <textarea
                  name={`entry_text_${block.block_pk}`}
                  placeholder="Write something..."
                  maxLength={MAX_TEXT}
                  rows={10}
                  value={block.content}
                  onChange={(e) =>
                    updateBlock(block.block_pk, { content: e.target.value })
                  }
                  className="w-full font-sans resize-none rounded-[10px] border-2 border-teal-800 bg-gray-100 px-5 py-3 text-base text-gray-900 placeholder:text-gray-500 transition focus:outline-none focus:ring-4 focus:ring-teal-800/20"
                ></textarea>
                <p className="self-end text-xs text-gray-500">
                  {(block.content ?? "").length} / {MAX_TEXT}
                </p>
              </>
            ) : (
              <p className="whitespace-pre-wrap">{block.content}</p>
            )
          ) : editing ? (
            <UploadImg
              imgId={block.block_pk}
              imageFile={imageFiles[block.block_pk] ?? null}
              existingUrl={
                block.content ? `/api/block-images/${block.content}` : ""
              }
              setImageFile={(file) => setBlockImage(block.block_pk, file)}
            />
          ) : (
            block.content && (
              <img
                src={`/api/block-images/${block.content}`}
                alt=""
                className="w-full rounded-[10px] mb-2 max-h-75 object-cover border-2 border-main-300"
              />
            )
          )}

          {blocks.length > 1 && editing && (
            <button
              type="button"
              onClick={() => removeBlock(block.block_pk)}
              className="self-end text-sm underline"
            >
              Remove
            </button>
          )}
        </div>
      ))}

      {editing && (
        <div className="flex gap-2">
          <AddButton
            icon="add"
            btnText="Add text"
            type="button"
            onClick={() => addBlock("text")}
          ></AddButton>
          <AddButton
            icon="add"
            btnText="Add image"
            type="button"
            onClick={() => addBlock("image")}
          ></AddButton>
        </div>
      )}
    </div>
  );
}

export default AddWikiBlock;
