import { useState, useEffect } from "react";
import MainLayout from "../../layouts/MainLayout";
import WikiWorld from "../../components/wiki/WikiWorld";
import AddWikiBtn from "../../components/wiki/AddWikiBtn";
import useFetch from "../../utils/useFetch";

function Character() {
  const [characters, setCharacters] = useState([]);

  const { data, loading, error } = useFetch("/api/create-character-view");

  useEffect(() => {
    if (data) {
      setCharacters(data.characters);
    }
  }, [data]);

  return (
    <MainLayout headerTitle="Character" color="teal">
      {loading && <p>Loading...</p>}

      {error && <p>Something went wrong.</p>}

      <AddWikiBtn
        btnText="Create new character"
        setNewData={setCharacters}
        createItem={(data) => ({
          character_pk: data.character_pk,
          character_name: data.character_name,
        })}
        inputName="character_name"
        api="/api/create-character-view"
        successHeader="character created"
        successMessage="your character has succsesfully been created"
        errorMessage="could not create character"
      />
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
