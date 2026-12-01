import MainLayout from "../../layouts/MainLayout";
import { useParams } from "react-router";
import WikiCategory from "../../components/wiki/WikiCategory";
import Breadcrumb from "../../components/navigation/BreadCrumb";
import fromSlug from "../../utils/FromSlug";
import toSlug from "../../utils/ToSlug";
import AddButton from "../../components/AddButton";
import { useEffect, useState } from "react";

function WikiWorld() {
  const { slug } = useParams();
  const worldSlug = slug ?? "";

  const [wikiCategories, setWikiCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`/api/create-entries/${encodeURIComponent(worldSlug)}`, {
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
  }, [worldSlug]);

  console.log(wikiCategories);

  if (loading) return null; // eller en skeleton
  if (error) return <p>{error}</p>;

  return (
    <MainLayout
      headerTitle={fromSlug(worldSlug)}
      color="teal"
      css="flex flex-col gap-8 lg:*:max-w-[40vw]"
    >
      <Breadcrumb></Breadcrumb>
      <AddButton
        link="true"
        to={`/wiki/${worldSlug}/new-entry`}
        btnText="add new content"
      ></AddButton>
      {wikiCategories.map((categorie) => (
        <WikiCategory
          key={categorie.id}
          title={categorie.name}
          worldSlug={worldSlug}
          entries={categorie.entries}
        />
      ))}
    </MainLayout>
  );
}

export default WikiWorld;
