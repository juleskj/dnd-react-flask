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

  if (!localStorage.getItem("characters")) {
    localStorage.setItem("characters", JSON.stringify(DRAFT_CHARACTER));
  }

  const [characters, setCharacters] = useState(
    JSON.parse(localStorage.getItem("characters")),
  );

  async function addCharacter(title) {
    const newCharacter = {
      id: crypto.randomUUID().replaceAll("-", ""),
      characterName: title,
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
      <section className="grid md:grid-cols-2 gap-y-4 gap-x-8 my-8">
        {characters.map((character) => (
          <WikiWorld
            key={character.id}
            id={character.id}
            worldTitle={character.characterName}
            to={`/character/${toSlug(character.characterName)}`}
          />
        ))}
      </section>
    </MainLayout>
  );
}

export default Character;
