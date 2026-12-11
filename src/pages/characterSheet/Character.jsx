import MainLayout from "../../layouts/MainLayout";
import { useState, useEffect } from "react";
import { useParams } from "react-router";
import WikiWorld from "../../components/wiki/WikiWorld";
import AddWikiBtn from "../../components/wiki/AddWikiBtn";
import GoBack from "../../components/navigation/GoBackBTN";
import useFetch from "../../utils/useFetch";
import ErrorPage from "../../components/ErrorPage";
import CharacterInCampaign from "../../components/character-sheet/RelationshipPicker";

function Character() {
  const [characters, setCharacters] = useState([]);
  const { campaign_pk } = useParams();

  const characterUrl = campaign_pk
    ? `/api/characters-in-campaign/${encodeURIComponent(campaign_pk)}`
    : "/api/create-character-view";

  const { data: characterData, loading, error } = useFetch(characterUrl);

  useEffect(() => {
    if (characterData?.characters) {
      setCharacters(characterData.characters);
    }
  }, [characterData]);

  if (error) {
    return <ErrorPage message={error} />;
  }

  return (
    <MainLayout
      headerTitle={campaign_pk ? "Campaign Characters" : "My Characters"}
      color="teal"
    >
      <GoBack fallback="/character" />
      {!campaign_pk ? (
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
      ) : (
        <div className=" md:max-w-[50%] lg:max-w-[30%]">
          <CharacterInCampaign />
        </div>
      )}
      <section
        className="flex flex-col gap-3 flex-1 rounded-[10px] bg-main-100/20
        p-4 mt-4 lg:grid lg:grid-cols-3 lg:auto-rows-min lg:content-start"
      >
        {characters.length === 0 ? (
          <article
            className="flex flex-col items-center justify-between py-8 px-4 rounded-[10px]
            w-full border-2 border-dashed border-main-300 bg-main-100/40 text-main-400"
          >
            {campaign_pk ? (
              <>
                <h3 className="first-letter:capitalize">
                  Characters linked to the campaign will appear here
                </h3>
                <p>Link your first character and be the first!</p>
              </>
            ) : (
              <>
                <h3 className="first-letter:capitalize">
                  Your characters will appear here
                </h3>
                <p>Get started by creating your first character.</p>
              </>
            )}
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
