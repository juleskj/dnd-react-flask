import MainLayout from "../../layouts/MainLayout";

import { useParams, useNavigate } from "react-router";
import { useEffect, useState } from "react";

import WikiCategory from "../../components/wiki/WikiCategory";
import Breadcrumb from "../../components/navigation/BreadCrumb";
import AddButton from "../../components/AddButton";
import EditButton from "../../components/EditButton";
import Button from "../../components/Button";

import fromSlug from "../../utils/FromSlug";
import toSlug from "../../utils/ToSlug";
import ConfirmDelete from "../../components/ConfirmDelete";

function WikiWorld() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const worldSlug = slug ?? "";

  const [wikiCategories, setWikiCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isEditing, setIsEditing] = useState(false);

  const [draftTitle, setDraftTitle] = useState("");
  const [draftCategories, setDraftCategories] = useState([]);

  const [isOpen, setIsOpen] = useState(false);

  // start the edeting
  function startEdit() {
    setDraftTitle(worldSlug);
    setDraftCategories(structuredClone(wikiCategories));
    console.log(setDraftCategories[0]);
    setIsEditing(true);
  }

  // cancel the edeting, setting all draft back to defualt
  function cancelEdit() {
    setDraftTitle("");
    setDraftCategories([]);

    setIsEditing(false);
  }

  // save the edeting, if a category is selected for deletion, an confirm is nesseary since all entries gets delete along side the catergory
  function saveEdit() {
    const hasDeletedCategories = draftCategories.some(
      (category) => category.deleted,
    );

    if (hasDeletedCategories) {
      setIsOpen(true);
      return;
    } else {
      saveEditAndDeletion();
      return;
    }
  }

  // update the draft
  function updateDraft(categoryId, field, value) {
    setDraftCategories((prev) =>
      prev.map((category) =>
        category.id === categoryId ? { ...category, [field]: value } : category,
      ),
    );
    console.log(draftCategories);
  }

  // set the category on soft delete in the draft
  function removeCategory(categoryId, deleteStatus) {
    updateDraft(categoryId, "deleted", deleteStatus);
  }

  // save all the edits to db
  async function saveEditAndDeletion() {
    const categoriesToSave = draftCategories.filter(
      (category) => !category.deleted,
    );
    console.log("edited:" + categoriesToSave);
    try {
      setIsOpen(false);

      const title = draftTitle;

      const response = await fetch(
        `/api/edit-wiki-world/${encodeURIComponent(worldSlug)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            editedCategories: categoriesToSave,
            newTitle: title,
          }),
        },
      );

      if (!response.ok) {
        throw new Error("faild to save categories");
      }

      const data = await response.json();

      console.log(data);

      if (data.newTitle !== fromSlug(worldSlug)) {
        navigate(`/wiki/${toSlug(data.newTitle)}`, { replace: true });
      }

      // Only update original state after successful response
      setWikiCategories(categoriesToSave);
      setDraftCategories([]);
      setDraftTitle("");
      setIsEditing(false);
    } catch (error) {
      console.error(error);
      alert("Could not save changes.");
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`/api/get-categories/${encodeURIComponent(worldSlug)}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (res.status === 404) throw new Error("World not found");
        if (!res.ok) throw new Error("Failed to fetch wiki");
        return res.json();
      })
      .then((data) => setWikiCategories(data))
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

  if (loading) return null;
  if (error) return <p>{error}</p>;

  return (
    <MainLayout headerTitle={fromSlug(worldSlug)} color="teal" css="">
      <ConfirmDelete
        isOpen={isOpen}
        onDelete={saveEditAndDeletion}
        deleteText="are you sure you want to delete this entry"
        setIsOpen={setIsOpen}
      ></ConfirmDelete>
      <div
        className={`${isEditing ? "flex flex-col" : "lg:grid lg:grid-cols-2"} `}
      >
        <Breadcrumb></Breadcrumb>
        {isEditing ? (
          <div className="flex flex-row  gap-2 py-2">
            <Button
              buttonText="save changes"
              buttonType="button"
              onClick={saveEdit}
              center={false}
            />
            <Button
              buttonText="cancel"
              center={false}
              buttonType="button"
              color="whiteTeal"
              onClick={cancelEdit}
            />
          </div>
        ) : (
          <EditButton side="right" onEdit={startEdit}></EditButton>
        )}
      </div>
      <div className=" flex flex-col  lg:*:max-w-[40vw] gap-4">
        {!isEditing && (
          <AddButton
            link="true"
            to={`/wiki/${worldSlug}/new-entry`}
            btnText="add new content"
          ></AddButton>
        )}
        {wikiCategories.length > 0 ? (
          (isEditing ? draftCategories : wikiCategories).map((categorie) => (
            <WikiCategory
              key={categorie.id}
              id={categorie.id}
              title={categorie.name}
              entries={categorie.entries}
              worldSlug={worldSlug}
              isEditing={isEditing}
              deleted={categorie.deleted}
              updateDraft={updateDraft}
              removeCategory={(id) =>
                updateDraft(id, "deleted", !categorie.deleted)
              }
            />
          ))
        ) : (
          <article
            className="flex flex-row items-center justify-between py-8 px-4 rounded-[10px]
                    w-full border-2 border-dashed border-main-300 bg-main-100/40 text-main-400"
          >
            <h3>create a new entry</h3>
          </article>
        )}
      </div>
    </MainLayout>
  );
}

export default WikiWorld;
