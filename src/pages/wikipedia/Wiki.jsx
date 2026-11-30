import MainLayout from "../../layouts/MainLayout";
import { useState, useEffect } from "react";
import Breadcrumb from "../../components/navigation/BreadCrumb";
import AddWikiBtn from "../../components/wiki/AddWikiBtn";
import WikiWorld from "../../components/wiki/WikiWorld";
import toSlug from "../../utils/ToSlug";

function Wiki() {
  const [worlds, setWorlds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/create-wiki")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch wikis");
        }

        return res.json();
      })
      .then((data) => {
        setWorlds(data);
      })
      .catch((error) => {
        console.error(error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  async function addWorld(title) {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) return;

    try {
      const response = await fetch("/api/create-wiki", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          wiki_title: trimmedTitle,
        }),
      });

      const data = await response.json();

      console.log(data);

      if (!response.ok) {
        throw new Error(data.error || "Failed to create wiki");
      }

      const newWorld = {
        wiki_pk: data.wiki_pk,
        wiki_name: data.wiki_title,
      };

      setWorlds((prev) => [...prev, newWorld]);
    } catch (error) {
      console.error("Error creating wiki:", error);
    }
  }

  return (
    <MainLayout headerTitle="The wikipedia" color="teal" css="">
      <Breadcrumb></Breadcrumb>
      <AddWikiBtn btnText="Create new world" onAdd={addWorld} />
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
