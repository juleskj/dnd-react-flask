import MainLayout from "../../layouts/MainLayout";
import { useState, useEffect } from "react";
import { useParams } from "react-router";
import WikiWorld from "../../components/wiki/WikiWorld";
import AddWikiBtn from "../../components/wiki/AddWikiBtn";
import GoBack from "../../components/navigation/GoBackBTN";
import useFetch from "../../utils/useFetch";
import ErrorPage from "../../components/ErrorPage";
import RelationshipPicker from "../../components/character-sheet/RelationshipPicker";

function Character() {
  const { campaign_pk } = useParams();

  const [myCharacters, setMyCharacters] = useState([]);
  const [campaignCharacters, setCampaignCharacters] = useState([]);
  const [hasMyCharacterInCampaign, setHasMyCharacterInCampaign] =
    useState(false);

  // Fetch your own characters
  const { data: myCharacterData, error: myCharacterError } = useFetch(
    "/api/create-character-view",
  );

  // Fetch campaign characters only when viewing a campaign
  const {
    data: campaignData,
    loading,
    error: campaignError,
  } = useFetch(
    campaign_pk
      ? `/api/characters-in-campaign/${encodeURIComponent(campaign_pk)}`
      : null,
  );

  const { data: userData } = useFetch(`/api/get-user`);

  // Populate your available characters
  useEffect(() => {
    if (myCharacterData?.characters) {
      setMyCharacters(myCharacterData.characters);
    }
  }, [myCharacterData]);

  // Populate characters already in the campaign
  useEffect(() => {
    if (campaignData?.characters) {
      setCampaignCharacters(campaignData.characters);
      setHasMyCharacterInCampaign(campaignData.has_my_character ?? false);
    }
  }, [campaignData]);

  async function removeCharacterFromCampaign(characterPk) {
    try {
      const response = await fetch("/api/charcter-in-campaign", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          campaign_fk: campaign_pk,
          character_fk: characterPk,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not remove character");
      }

      setCampaignCharacters((prev) =>
        prev.filter((character) => character.character_pk !== characterPk),
      );

      // Recalculate whether you still have a character in the campaign
      const removedCharacter = campaignCharacters.find(
        (character) => character.character_pk === characterPk,
      );

      if (removedCharacter?.user_fk) {
        const remainingCharacters = campaignCharacters.filter(
          (character) => character.character_pk !== characterPk,
        );

        setHasMyCharacterInCampaign(
          remainingCharacters.some(
            (character) =>
              String(character.user_fk) === String(removedCharacter.user_fk),
          ),
        );
      }
    } catch (error) {
      console.error("Error removing character:", error);
    }
  }

  if (campaignError || myCharacterError) {
    return <ErrorPage message={campaignError || myCharacterError} />;
  }

  if (loading) {
    return (
      <MainLayout headerTitle="Campaign Characters" color="teal">
        <GoBack fallback="/character" />
        <p>Loading characters...</p>
      </MainLayout>
    );
  }

  // Characters to display on the page
  const displayedCharacters = campaign_pk ? campaignCharacters : myCharacters;

  return (
    <MainLayout
      headerTitle={campaign_pk ? "Campaign Characters" : "My Characters"}
      color="teal"
    >
      <GoBack fallback="/character" />

      {!campaign_pk ? (
        <AddWikiBtn
          btnText="Create new character"
          setNewData={setMyCharacters}
          createItem={(data) => ({
            character_pk: data.character_pk,
            character_name: data.character_name,
          })}
          inputName="character_name"
          api="/api/create-character-view"
          successHeader="character created"
          successMessage="your character has successfully been created"
          errorMessage="could not create character"
        />
      ) : (
        !hasMyCharacterInCampaign && (
          <div className="md:max-w-[50%] lg:max-w-[30%]">
            <RelationshipPicker
              onlyOnePick={false}
              items={myCharacters}
              selectedItems={campaignCharacters}
              onChange={(newCharacters) => {
                setCampaignCharacters(newCharacters);
                setHasMyCharacterInCampaign(true);
              }}
              onRemove={removeCharacterFromCampaign}
              canRemove={(character) =>
                userData?.user?.user_pk != null &&
                String(character.user_fk) === String(userData.user.user_pk)
              }
              itemId="character_pk"
              itemName="character_name"
              buttonText="Add character"
              emptyText="No characters available to add."
              selectedEmptyText="No characters in this campaign yet."
              getBody={(character) => ({
                campaign_fk: campaign_pk,
                character_fk: character.character_pk,
              })}
              title="characters in campaign"
            />
          </div>
        )
      )}

      <section
        className="flex flex-col gap-3 flex-1 rounded-[10px] bg-main-100/20
        p-4 mt-4 lg:grid lg:grid-cols-3 lg:auto-rows-min lg:content-start"
      >
        {displayedCharacters.length === 0 ? (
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
          displayedCharacters.map((character) => (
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
