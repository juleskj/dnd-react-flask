import { useState, useEffect } from "react";
import MainLayout from "../../layouts/MainLayout";
import WikiWorld from "../../components/wiki/WikiWorld";
import AddWikiBtn from "../../components/wiki/AddWikiBtn";

function Character() {
  const [characters, setCharacters] = useState([]);

  useEffect(() => {
    fetch("/api/create-character-view")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setCharacters(data.characters))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  async function addCharacter(title) {
    const newCharacter = {
      character_pk: crypto.randomUUID().replaceAll("-", ""),
      character_name: title,
    };

    try {
      const response = await fetch("/api/create-character-view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newCharacter }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create character");
      }

      setCharacters((prev) => [...prev, newCharacter]);
    } catch (error) {
      console.error("Error creating character:", error);
    }
  }

  console.log("characters:", characters, characters?.length);

  return (
    <MainLayout headerTitle="Character" color="teal">
      <AddWikiBtn btnText="Create new character" onAdd={addCharacter} />
      <section
        className="flex flex-col gap-3 flex-1 rounded-[10px] bg-main-100/20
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
              subtitle={[`Level ${character.level || 1}`, character.race]
                .filter(Boolean)
                .join(" · ")}
              icon={character.character_name.charAt(0).toUpperCase()}
              to={`/character/${character.character_pk}`}
            />
          ))
        )}
      </section>
    </MainLayout>
  );
}

export default Character;
