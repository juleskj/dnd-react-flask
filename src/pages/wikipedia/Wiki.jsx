import MainLayout from "../../layouts/MainLayout";
import { useState, useEffect } from "react";
import Breadcrumb from "../../components/navigation/BreadCrumb";
import AddWikiBtn from "../../components/wiki/AddWikiBtn";
import WikiWorld from "../../components/wiki/WikiWorld";
import useFetch from "../../utils/useFetch";
import toSlug from "../../utils/ToSlug";
import Toast from "../../components/Toast";
import ErrorPage from "../../components/ErrorPage";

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

  if (error) {
    return <ErrorPage message={error} />;
  }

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
            className="flex flex-col items-center justify-between py-8 px-4 rounded-[10px]
                    w-full border-2 border-dashed border-main-300 bg-main-100/40 text-main-400"
          >
            <h3>Your worlds will appear here</h3>
            <p>Get started by creating your first world.</p>
          </article>
        )}
      </section>
    </MainLayout>
  );
}

export default Wiki;
