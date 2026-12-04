import { useState, useEffect } from "react";
import MainLayout from "../../layouts/MainLayout";
import WikiWorld from "../../components/wiki/WikiWorld";
import toSlug from "../../utils/ToSlug";
import AddWikiBtn from "../../components/wiki/AddWikiBtn";

function Character() {
  const DRAFT_CHARACTER = [
    {
      id: "1",
      characterName: "alex",
    },
    {
      id: "2",
      characterName: "luna",
    },
    {
      id: "3",
      characterName: "sheldon cooper",
    },
    { id: "4", characterName: "cactus" },
  ];

  const [characters, setCharacters] = useState([]);

  useEffect(() => {
    fetch("/api/create-character-view")
      .then((res) => res.json())
      .then((data) => {
        setCharacters(data.characters);
        console.log("Data from API:", data);
      })
      .catch((error) => {
        console.error("Error fetching data:", error);
      });
  }, []);

  if (!localStorage.getItem("characters")) {
    localStorage.setItem("characters", JSON.stringify(DRAFT_CHARACTER));
  }

  async function addCharacter(title) {
    const newCharacter = {
      character_pk: crypto.randomUUID().replaceAll("-", ""),
      character_name: title,
    };

    setCharacters((prev) => [...prev, newCharacter]);

    localStorage.setItem(
      "characters",
      JSON.stringify([...characters, newCharacter]),
    );

    try {
      const response = await fetch("/api/create-character-view", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ newCharacter: newCharacter }),
      });

      const data = await response.json();

      console.log(data);

      if (!response.ok) {
        throw new Error(data.error || "Failed to create wiki");
      }
    } catch (error) {
      console.error("Error creating character:", error);
    }
  }
  return (
    <MainLayout headerTitle="Character" color="teal">
      <AddWikiBtn btnText="Create new character" onAdd={addCharacter} />
      <section
        className=" flex flex-col gap-3 flex-1 rounded-[10px] bg-main-100/20 
        p-4 mt-4 lg:grid lg:grid-cols-3 lg:auto-rows-min lg:content-start"
      >
        {characters.length === 0 ? (
          <article
            className="flex flex-row items-center justify-between py-8 px-4 rounded-[10px]
                    w-full border-2 border-dashed border-main-300 bg-main-100/40 text-main-400"
          >
            <h3 className="first-letter:capitalize">Create your characters</h3>
          </article>
        ) : (
          characters.map((character) => (
            <WikiWorld
              key={character.character_pk}
              id={character.character_pk}
              worldTitle={character.character_name}
              to={`/character/${character.character_pk}`}
            />
          ))
        )}
      </section>
    </MainLayout>
  );
}

export default Character;
