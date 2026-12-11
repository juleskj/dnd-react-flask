import { useParams, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";

import Breadcrumb from "../../components/navigation/BreadCrumb";
import EditButton from "../../components/EditButton";

import EntryDetailList from "../../components/wiki/EntryDetailList";
import useScrollDirection from "../../utils/UseScrollDirection";
import ContextLinkWrapper from "../../components/wiki/ContextLinkWrapper";
import InputField from "../../components/InputField";
import AddWikiBlock from "../../components/wiki/AddWikiBlock";
import Toast from "../../components/Toast";
import ConfirmDelete from "../../components/ConfirmDelete";
import SaveAndCancelBtn from "../../components/wiki/SaveAndCancelBtn";
import AddWikiCategori from "../../components/wiki/AddWikiCategori";

import fromSlug from "../../utils/FromSlug";
import toSlug from "../../utils/ToSlug";
import toDataUrl from "../../utils/ToDataUrl";
import useFetch from "../../utils/useFetch";
import ErrorPage from "../../components/ErrorPage";

function WikiEntry() {
  const { entry: entrySlug, slug } = useParams();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [imageFiles, setImageFiles] = useState({});
  const [entry, setEntry] = useState(null);
  const [categories, setCategories] = useState([]);

  const [isOpen, setIsOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toast, setToast] = useState({
    state: "success",
    toastHeader: "",
    toastMessage: "",
  });

  const scrollDirection = useScrollDirection();

  const handleShow = () => {
    setShowToast(true);

    setTimeout(() => {
      setShowToast(false);
    }, 5000);
  };

  // get entries
  const {
    data: entryData,
    loading: entryLoading,
    error: entryError,
  } = useFetch(`/api/create-entries/${encodeURIComponent(entrySlug)}`);

  // get category data
  const {
    data: categoryData,
    loading: categoryLoading,
    error: categoryError,
  } = useFetch(`/api/get-categories/${encodeURIComponent(slug)}`);

  useEffect(() => {
    if (entryData) {
      setEntry(entryData.entry);
    }
  }, [entryData]);

  useEffect(() => {
    if (categoryData) {
      setCategories(categoryData);
    }
  }, [categoryData]);

  const { data: ownershipData } = useFetch(
    `/api/wiki-owner/${encodeURIComponent(slug)}`,
  );

  const isOwner = ownershipData?.is_owner === true;
  console.log(isOwner);

  if (entryError) {
    return <ErrorPage message={entryError} />;
  }

  if (categoryError) {
    return <ErrorPage message={categoryError} />;
  }

  if (entryLoading || categoryLoading) return null;

  if (!entry) return <ErrorPage message="this entry does not exist" />;

  // get the categories for the context list

  const isCurrentEntry =
    entry?.entry_name && toSlug(entry.entry_name) === entrySlug;

  function startEdit() {
    setDraft(entry);
    setImageFiles({});
    setIsEditing(true);
  }

  function startEdit() {
    setDraft({
      ...entry,
      category: entry.category
        ? {
            id: entry.category.id,
            name: entry.category.name,
            isNew: false,
          }
        : null,
    });

    setImageFiles({});
    setIsEditing(true);
  }

  function cancelEdit() {
    setDraft(null);
    setImageFiles({});
    setIsEditing(false);
  }

  // save the edited entry

  async function saveEdit() {
    console.log("update", draft, imageFiles);

    try {
      const blocks = await Promise.all(
        (draft.blocks ?? []).map(async (block) => {
          const file = imageFiles[block.block_pk];
          return block.type === "image" && file
            ? { ...block, content: await toDataUrl(file) }
            : block;
        }),
      );

      const response = await fetch(
        `/api/edit-entry/${encodeURIComponent(entry.entry_pk)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            entry_name: draft.entry_name,
            blocks,
            details: draft.details ?? [],
            context: draft.context ?? [],
            category_name: draft.category.name,
            category_is_new: draft.category.isNew,
            blocks,
          }),
        },
      );

      const currentEntry = await response.json();
      if (!response.ok)
        throw new Error(currentEntry.error || "Failed to save entry");

      const newName = draft.entry_name.trim();
      const newSlug = toSlug(newName);

      setEntry({ ...draft, entry_name: newName, blocks: currentEntry.blocks });
      setImageFiles({});
      setIsEditing(false);

      // keep the category list in sync with the new name
      setCategories((prev) =>
        prev.map((cat) => ({
          ...cat,
          entries: cat.entries.map((e) =>
            e.id === entry.entry_pk ? { ...e, name: newName } : e,
          ),
        })),
      );

      if (newSlug !== entrySlug) {
        navigate(`/wiki/${slug}/${newSlug}`, { replace: true });
      }

      setToast({
        state: "success",
        toastHeader: "saved",
        toastMessage: "successfully saved entry",
      });
    } catch (err) {
      console.error(err);

      setToast({
        state: "error",
        toastHeader: "Something went wrong",
        toastMessage: "failed to save entry",
      });
    }
    handleShow();
  }

  function updateDraft(field, value) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  const currentEntry = isEditing ? draft : entry;

  async function onDelete() {
    try {
      const response = await fetch(
        `/api/delete-entry/${encodeURIComponent(entry.entry_pk)}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const currentEntry = await response.json();

      if (!response.ok || !currentEntry.success) {
        throw new Error(currentEntry.error || "Failed to delete entry");
      }

      return (window.location.href = `/wiki/${slug}`);
    } catch (error) {
      console.error(error);
      setToast({
        state: "error",
        toastHeader: "Something went wrong",
        toastMessage: "failed to delete entry",
      });
    }
  }
  function handleOpen() {
    setIsOpen(true);
  }

  return (
    <MainLayout headerTitle={fromSlug(entrySlug)} color="teal" css="  ">
      <Toast
        state={toast.state}
        toastMessage={toast.toastMessage && toast.toastMessage}
        toastHeader={toast.toastHeader}
        showToast={showToast}
      ></Toast>
      <ConfirmDelete
        isOpen={isOpen}
        deleteText="are you sure you want to delete this entry"
        onDelete={onDelete}
        setIsOpen={setIsOpen}
      ></ConfirmDelete>
      <Breadcrumb></Breadcrumb>

      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 md:gap-4 lg:border-2 lg:border-main-300 lg:p-4 lg:rounded-[10px]">
        {!isEditing && isOwner && (
          <div className="col-span-2 row-start-1 row-end-2 ">
            <EditButton onEdit={startEdit} onDelete={handleOpen} />
          </div>
        )}

        <section className="flex flex-col items-stretch gap-5 [&_p]:max-w-[65ch]  relative mb-8 mb:mb-0 lg:mb-0 ">
          {isEditing && (
            <AddWikiCategori
              categories={categories}
              category={draft.category}
              onChange={(category) => updateDraft("category", category)}
            />
          )}
          {isEditing && (
            <InputField
              type="text"
              placeholder="create a title"
              iDhtmlFor="entry-title"
              inputName="entry_title"
              labelText=" Entry title"
              required={true}
              color="dark"
              value={draft.entry_name}
              onChange={(e) => updateDraft("entry_name", e.target.value)}
            ></InputField>
          )}

          <AddWikiBlock
            editing={isEditing}
            blocks={currentEntry.blocks}
            onChange={(blocks) => updateDraft("blocks", blocks)}
            imageFiles={imageFiles}
            setImageFiles={setImageFiles}
          />

          <EntryDetailList
            editing={isEditing}
            details={currentEntry.details}
            onChange={(details) => updateDraft("details", details)}
          />
        </section>

        <section
          className={`sticky [transition:transform_0.3s_ease-in,0.3s_linear]  ${scrollDirection === "down" ? "top-5" : "top-25"}`}
        >
          <ContextLinkWrapper
            categoriesEntries={categories}
            editing={isEditing}
            worldSlug={slug}
            currentSlug={entrySlug}
            contextLinks={currentEntry.context}
            onChange={(context) => updateDraft("context", context)}
          ></ContextLinkWrapper>
        </section>

        <SaveAndCancelBtn
          isEditing={isEditing}
          onclickSave={saveEdit}
          onclickCancle={cancelEdit}
        ></SaveAndCancelBtn>
      </div>
    </MainLayout>
  );
}

export default WikiEntry;
