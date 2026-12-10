import MainLayout from "../../layouts/MainLayout";
import { useState, useEffect } from "react";
import Breadcrumb from "../../components/navigation/BreadCrumb";
import AddWikiBtn from "../../components/wiki/AddWikiBtn";
import WikiWorld from "../../components/wiki/WikiWorld";
import useFetch from "../../utils/useFetch";
import toSlug from "../../utils/ToSlug";
import Toast from "../../components/Toast";

function Wiki() {
  const [worlds, setWorlds] = useState([]);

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

  const { data, loading, error } = useFetch(`/api/create-wiki`);

  useEffect(() => {
    if (data) {
      setWorlds(data);
    }
  }, [data]);

  // async function addWorld(title) {
  //   const trimmedTitle = title.trim();

  //   if (!trimmedTitle) return;

  //   try {
  //     const response = await fetch("/api/create-wiki", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({
  //         wiki_title: trimmedTitle,
  //       }),
  //     });

  //     const data = await response.json();

  //     console.log(data);

  //     if (!response.ok) {
  //       throw data;
  //     }

  //     const newWorld = {
  //       wiki_pk: data.wiki_pk,
  //       wiki_name: data.wiki_title,
  //     };

  //     setToast({
  //       state: "success",
  //       toastHeader: "world created",
  //       toastMessage: "your world has succsesfully been created",
  //     });

  //     setWorlds((prev) => [...prev, newWorld]);
  //   } catch (error) {
  //     setToast({
  //       state: "error",
  //       toastHeader: error.error,
  //       toastMessage: error.message,
  //     });

  //     console.error("Error creating wiki:", error);
  //   }
  //   handleShow();
  // }

  return (
    <MainLayout headerTitle="The wikipedia" color="teal" css="">
      <Toast
        state={toast.state}
        toastMessage={toast.toastMessage && toast.toastMessage}
        toastHeader={toast.toastHeader}
        showToast={showToast}
      ></Toast>

      <Breadcrumb></Breadcrumb>
      <AddWikiBtn
        btnText="Create new world"
        setNewData={setWorlds}
        createItem={(data) => ({
          wiki_pk: data.wiki_pk,
          wiki_name: data.wiki_title,
        })}
        api="/api/create-wiki"
        inputName="wiki_title"
        successHeader="world created"
        successMessage="your world has succsesfully been created"
        errorMessage="could not create world"
      />
      <section
        id="wiki-worlds"
        className="flex flex-col gap-3 flex-1 rounded-[10px] bg-main-100/20 
        p-4 mt-4 lg:grid lg:grid-cols-3 lg:auto-rows-min lg:content-start"
      >
        {loading ? null : worlds.length > 0 ? (
          worlds.map((world) => (
            <WikiWorld
              key={world.wiki_pk}
              worldTitle={world.wiki_name}
              to={`/Wiki/${toSlug(world.wiki_name)}`}
            />
          ))
        ) : (
          <article
            className="flex flex-row items-center justify-between py-8 px-4 rounded-[10px]
                    w-full border-2 border-dashed border-main-300 bg-main-100/40 text-main-400"
          >
            <h3 className="first-letter:capitalize">Create your world</h3>
          </article>
        )}
      </section>
    </MainLayout>
  );
}

export default Wiki;
