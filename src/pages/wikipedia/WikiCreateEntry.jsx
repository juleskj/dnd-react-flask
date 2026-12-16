import MainLayout from "../../layouts/MainLayout";

import { useState, useEffect } from "react";
import { useParams } from "react-router";

import Breadcrumb from "../../components/navigation/BreadCrumb";
import ContextLinkWrapper from "../../components/wiki/ContextLinkWrapper";
import EntryDetailList from "../../components/wiki/EntryDetailList";
import InputField from "../../components/InputField";
import AddWikiCategori from "../../components/wiki/AddWikiCategori";
import AddWikiBlock from "../../components/wiki/AddWikiBlock";
import Toast from "../../components/Toast";
import SaveAndCancelBtn from "../../components/wiki/SaveAndCancelBtn";

import toDataUrl from "../../utils/ToDataUrl";
import useScrollDirection from "../../utils/UseScrollDirection";

const newBlock = crypto.randomUUID().replaceAll("-", "");

const ENTRY_DATA = {
  entry_title: "",
  blocks: [{ block_pk: newBlock, type: "text", content: "", block_order: "0" }], // starts with on textarea
  details: [],
  context: [],
  category: null,
};

function WikiCreateEntry() {
  const { slug } = useParams();
  const worldSlug = slug ?? "";

  const scrollDirection = useScrollDirection();
  const entryKey = `entry-data-${worldSlug}`;

  // image upload
  const [imageFiles, setImageFiles] = useState({});

  const [entry, setEntry] = useState(() => {
    try {
      const saved = localStorage.getItem(entryKey);
      return saved ? { ...ENTRY_DATA, ...JSON.parse(saved) } : ENTRY_DATA;
    } catch {
      return ENTRY_DATA;
    }
  });

  const [showToast, setShowToast] = useState(false);
  const [toast, setToast] = useState({
    state: "success",
    toastHeader: "",
    toastMessage: "",
  });

  const handleShow = () => {
    setShowToast(true);

    setTimeout(() => {
      setShowToast(false);
    }, 5000);
  };

  // auto-save the entry
  useEffect(() => {
    localStorage.setItem(entryKey, JSON.stringify(entry));
  }, [entry, entryKey]);

  // when a field gets a change it updates the entry
  function updateField(field, value) {
    setEntry((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    const title = (entry.entry_title ?? "").trim();
    const category = entry.category;

    if (!title) {
      setToast({
        state: "error",
        toastHeader: "Missing title",
        toastMessage: "Please give your entry a title before saving.",
      });
      handleShow();
      return;
    }

    try {
      const blocksToSend = await Promise.all(
        entry.blocks.map(async (block) => {
          if (block.type !== "image") return block;

          const file = imageFiles[block.block_pk];
          if (!file) throw new Error("Choose an image for every image block");

          return { ...block, content: await toDataUrl(file) };
        }),
      );

      const response = await fetch(`/api/create-entries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          entry_title: title,
          category_name: category?.name ?? "",
          category_is_new: category?.isNew ?? false,
          blocks: JSON.stringify(blocksToSend),
          details: JSON.stringify(entry.details ?? []),
          context: JSON.stringify(entry.context ?? []),
          wiki_world: worldSlug,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save entry");
      }

      if (data.success) {
        localStorage.removeItem(entryKey);

        return (window.location.href = `/wiki/${worldSlug}/${encodeURIComponent(data.entry_title)}`);
      }
    } catch (err) {
      setToast({
        state: "error",
        toastHeader: "Something went wrong",
        toastMessage: err.message || "Failed to save entry",
      });
      console.error(err);
    }
    handleShow();
  }

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  console.log(worldSlug);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`/api/get-categories/${encodeURIComponent(worldSlug)}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (res.status === 404) throw new Error("categories not found");
        if (!res.ok) throw new Error("Failed to fetch categories");
        return res.json();
      })
      .then((data) => setCategories(data))
      .catch((err) => {
        if (err.name === "AbortError") return; // ignoreres
        console.error(err);
        setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  console.log(categories);

  if (error) return <p>{error}</p>;

  return (
    <MainLayout
      headerTitle="New content"
      color="teal"
      css="lg:grid lg:grid-cols-2 lg:items-start lg:gap-16 md:gap-8 "
    >
      <Toast
        state={toast.state}
        toastMessage={toast.toastMessage && toast.toastMessage}
        toastHeader={toast.toastHeader}
        showToast={showToast}
      ></Toast>
      <section className="flex flex-col gap-6 *:bg-main-100/20 *:p-2 *:m-0 *:rounded-[10px] items-stretch [&_p]:max-w-[65ch]  relative mb-8 mb:mb-0 lg:mb-0">
        <Breadcrumb></Breadcrumb>
        <AddWikiCategori
          categories={categories}
          category={entry.category}
          onChange={(category) => updateField("category", category)}
        />
        <InputField
          type="text"
          placeholder="create a title"
          iDhtmlFor="entry-title"
          inputName="entry_title"
          labelText=" Entry title"
          color="dark"
          value={entry.entry_title}
          onChange={(e) => updateField("entry_title", e.target.value)}
        ></InputField>

        <AddWikiBlock
          blocks={entry.blocks}
          onChange={(blocks) => updateField("blocks", blocks)}
          imageFiles={imageFiles}
          setImageFiles={setImageFiles}
        ></AddWikiBlock>

        <EntryDetailList
          editing={true}
          details={entry.details}
          onChange={(details) => updateField("details", details)}
        ></EntryDetailList>
      </section>

      <section
        className={`sticky [transition:transform_0.3s_ease-in,0.3s_linear]  ${scrollDirection === "down" ? "top-5" : "top-25"}`}
      >
        <ContextLinkWrapper
          worldSlug={worldSlug}
          contextLinks={entry.context}
          categoriesEntries={categories}
          onChange={(context) => updateField("context", context)}
        />
      </section>
      <SaveAndCancelBtn
        onclickSave={handleSave}
        onclickCancle={() => {
          window.location.href = `/wiki/${worldSlug}`;
        }}
      ></SaveAndCancelBtn>
    </MainLayout>
  );
}

export default WikiCreateEntry;
