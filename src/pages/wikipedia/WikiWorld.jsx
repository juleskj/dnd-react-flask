import MainLayout from "../../layouts/MainLayout";

import { useParams, useNavigate } from "react-router";
import { useEffect, useState } from "react";

import WikiCategory from "../../components/wiki/WikiCategory";
import Breadcrumb from "../../components/navigation/BreadCrumb";
import AddButton from "../../components/AddButton";
import EditButton from "../../components/EditButton";
import Button from "../../components/Button";
import SaveAndCancelBtn from "../../components/wiki/SaveAndCancelBtn";
import Toast from "../../components/Toast";

import useFetch from "../../utils/useFetch";
import fromSlug from "../../utils/FromSlug";
import toSlug from "../../utils/ToSlug";
import ConfirmDelete from "../../components/ConfirmDelete";
import InputField from "../../components/InputField";
import ErrorPage from "../../components/ErrorPage";

function WikiWorld() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const worldSlug = slug ?? "";

  const [wikiCategories, setWikiCategories] = useState([]);

  const [isEditing, setIsEditing] = useState(false);

  const [draftTitle, setDraftTitle] = useState("");
  const [draftCategories, setDraftCategories] = useState([]);

  const [isOpen, setIsOpen] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [deleteHandle, setDeleteHandle] = useState(null);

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

  // start the edeting
  function startEdit() {
    setDraftTitle(fromSlug(worldSlug));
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

  function onDelete() {
    setDeleteText(
      "Are you sure you want to delete this world and everything in it",
    );
    setDeleteHandle(() => handleDelete);
    setIsOpen(true);
  }

  async function handleDelete() {
    setIsOpen(false);
    setDeleteHandle(null);

    try {
      const response = await fetch(
        `/api/delete-wiki-world/${encodeURIComponent(worldSlug)}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) {
        throw new Error("faild to delete world ");
      }

      if (response.ok) {
        navigate(`/wiki`);
      }
    } catch (error) {
      console.log(error);
    }
  }

  // save the edeting, if a category is selected for deletion, an confirm is nesseary since all entries gets delete along side the catergory
  function saveEdit() {
    const hasDeletedCategories = draftCategories.some(
      (category) => category.deleted,
    );

    if (hasDeletedCategories) {
      setDeleteText(
        "Are you sure you want to delete this category and all its entries",
      );
      setDeleteHandle(() => saveEditAndDeletion);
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

      const data = await response.json();

      if (!response.ok) {
        throw data;
      }

      console.log(data);

      if (data.newTitle !== fromSlug(worldSlug)) {
        navigate(`/wiki/${toSlug(data.newTitle)}`, { replace: true });
      }

      // update original state after successful response
      setWikiCategories(categoriesToSave);
      setDraftCategories([]);
      setDraftTitle("");
      setIsEditing(false);

      setToast({
        state: "success",
        toastHeader: "world changes has been saved",
        toastMessage: "your world has succsesfully been saved",
      });
    } catch (error) {
      console.error(error);

      setToast({
        state: "error",
        toastHeader: error.error,
        toastMessage: error.message,
      });
    }
    handleShow();
  }

  // fetch the data
  const {
    data: categoryData,
    loading: categoryLoading,
    error: categoryError,
  } = useFetch(`/api/get-categories/${encodeURIComponent(worldSlug)}`);

  useEffect(() => {
    if (categoryData) {
      setWikiCategories(categoryData);
    }
  }, [categoryData]);

  const { data: ownershipData } = useFetch(
    `/api/wiki-owner/${encodeURIComponent(worldSlug)}`,
  );

  const isOwner = ownershipData?.is_owner === true;

  if (categoryError) {
    return <ErrorPage message={categoryError} />;
  }

  if (categoryLoading) return null;

  return (
    <MainLayout headerTitle={fromSlug(worldSlug)} color="teal" css="">
      <ConfirmDelete
        isOpen={isOpen}
        onDelete={deleteHandle}
        deleteText={deleteText}
        setIsOpen={setIsOpen}
      ></ConfirmDelete>
      <Toast
        state={toast.state}
        toastMessage={toast.toastMessage && toast.toastMessage}
        toastHeader={toast.toastHeader}
        showToast={showToast}
      ></Toast>

      <div
        className={`${isEditing ? "flex flex-col" : "lg:grid lg:grid-cols-2"} `}
      >
        <Breadcrumb></Breadcrumb>
        {!isEditing && isOwner && (
          <EditButton
            side="right"
            onEdit={startEdit}
            onDelete={onDelete}
          ></EditButton>
        )}
      </div>
      <div className=" flex flex-col  lg:*:max-w-[40vw] gap-4">
        {isEditing && isOwner && (
          <div className="flex flex-col gap-2">
            <InputField
              inputName="new-categori"
              labelText="Wiki name"
              inputRequirements="World name cannot be empty and can only be 50 character"
              required
              minlength={1}
              maxlength={50}
              type="text"
              iDhtmlFor="new_categori"
              placeholder="Enter wiki name..."
              value={fromSlug(draftTitle)}
              onChange={(e) => setDraftTitle(e.target.value)}
              color="dark"
            />
          </div>
        )}

        {!isEditing && isOwner && (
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
      <SaveAndCancelBtn
        isEditing={isEditing}
        onclickSave={saveEdit}
        onclickCancle={cancelEdit}
      ></SaveAndCancelBtn>
    </MainLayout>
  );
}

export default WikiWorld;
