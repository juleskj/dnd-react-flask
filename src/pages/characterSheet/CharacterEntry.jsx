import MainLayout from "../../layouts/MainLayout";
import { useParams } from "react-router";
import { useState, useEffect } from "react";

import AbilityComp from "../../components/character-sheet/AbilityComp";
import CombatStats from "../../components/character-sheet/CombatStats";
import CharacterInfo from "../../components/character-sheet/CharacterInfo";
import AttacksComp from "../../components/character-sheet/AttacksComp";
import EquipmentComp from "../../components/character-sheet/EquipmentComp";
import CantripsComp from "../../components/character-sheet/CantripsComp";
import SpellsComp from "../../components/character-sheet/SpellsComp";
import LinedTextarea from "../../components/character-sheet/LinedTextarea";
import YouDied from "../../components/character-sheet/YouDied";
import Stabilized from "../../components/character-sheet/Stabilized";
import EditButton from "../../components/EditButton";
import Button from "../../components/Button";
import SaveStatusComp from "../../components/SaveStatusComp";
import RelationshipPicker from "../../components/character-sheet/RelationshipPicker";
import GoBack from "../../components/navigation/GoBackBTN";
import ErrorPage from "../../components/ErrorPage";
import CharacterLinkField from "../../components/character-sheet/CharacterLinkField";

import { ABILITIES, useCharacter } from "../../utils/useCharacter";
import { getProficiencyBonus, formatBonus } from "../../utils/Cals";
import useFetch from "../../utils/useFetch";
import UploadImg from "../../components/UploadImg";

function Character() {
  const { characterPk } = useParams();
  const [characterCampaigns, setCharacterCampaigns] = useState([]);
  const [otherCharacterCampaigns, setOtherCharacterCampaigns] = useState([]);
  const [campaigns, setCampaigns] = useState([]);

  // checks the owner ship of the character
  const { data: ownershipData, loading: ownershipLoading } = useFetch(
    `/api/character-owner/${encodeURIComponent(characterPk)}`,
  );

  const {
    character: c,
    setField,
    setIn,
    toggleIn,
    toggleDeathSave,
    addAttack,
    addCantrip,
    changeAttack,
    removeAttack,
    changeCantrip,
    removeCantrip,
    addSpell,
    changeSpell,
    removeSpell,
    saveStatus,
    loading,
    error,
    imageFile,
    setImageFile,
  } = useCharacter(characterPk);

  const isOwner = ownershipData?.is_owner === true;
  const isDead = c.deathSaves.failures.every(Boolean);
  const isStable = !isDead && c.deathSaves.successes.every(Boolean);

  const proficiencyBonus = getProficiencyBonus(c.level);

  const handleLevelChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    setField("level", value === "" ? "" : Math.min(20, Number(value)));
  };

  // gets all campaigns the user is in
  const { data: campaignsData } = useFetch("/api/get-campaigns");

  useEffect(() => {
    if (campaignsData?.campaigns) {
      setCampaigns(campaignsData.campaigns);
    }
  }, [campaignsData]);

  // ses what campaigns the character is in
  const { data: characterInCampaignData } = useFetch(
    `/api/charcter-in-campaign/${encodeURIComponent(characterPk)}`,
  );

  useEffect(() => {
    if (characterInCampaignData) {
      setCharacterCampaigns(
        characterInCampaignData.character_in_campaign || [],
      );
      setOtherCharacterCampaigns(
        characterInCampaignData.other_character_campaigns || [],
      );
    }
  }, [characterInCampaignData]);

  // remove character from campaign
  async function removeFromCampaign(campaignPk) {
    try {
      const response = await fetch("/api/charcter-in-campaign", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          campaign_fk: campaignPk,
          character_fk: characterPk,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not remove character");
      }

      setCharacterCampaigns((prev) =>
        prev.filter((campaign) => campaign.campaign_pk !== campaignPk),
      );
    } catch (error) {
      console.error("Error removing character from campaign:", error);
    }
  }

  // delete charcter
  async function onDelete() {
    try {
      const response = await fetch(
        `/api/delete-character-sheet/${characterPk}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            characterPk: characterPk,
          }),
        },
      );

      const deleteData = await response.json();

      if (!response.ok) {
        throw new Error(deleteData.error || "Failed to create wiki");
      }

      if (response.ok) {
        return (window.location.href = "/character");
      }
    } catch (error) {
      console.error("Error deleting character:", error);
    }
  }

  // handle the opening of edit button
  function handleOpen() {
    setIsOpen(true);
  }
  const [isOpen, setIsOpen] = useState(false);

  if (loading) {
    return <p>Loading...</p>;
  }

  if (error) {
    return <ErrorPage message={error} />;
  }

  return (
    <MainLayout headerTitle={c.name} color="teal" css="grid gap-2">
      <GoBack fallback="/character" />
      <SaveStatusComp
        saveStatus={saveStatus}
        saveText="Character has been saved"
      ></SaveStatusComp>
      {isOwner && (
        <>
          <EditButton
            editOption={false}
            side="right"
            onDelete={handleOpen}
          ></EditButton>
          <div className="grid grid-cols-2 items-start  gap-10 ">
            <CharacterLinkField
              value={c.characterLink}
              onChange={(url) => setField("characterLink", url)}
            />
            <RelationshipPicker
              items={campaigns}
              selectedItems={characterCampaigns}
              unavailableItems={otherCharacterCampaigns}
              onChange={setCharacterCampaigns}
              onRemove={removeFromCampaign}
              itemId="campaign_pk"
              itemName="campaign_name"
              buttonText="Add character to campaign"
              getBody={(campaign) => ({
                campaign_fk: campaign.campaign_pk,
                character_fk: characterPk,
              })}
              title="add to campaign"
            />
          </div>
        </>
      )}

      {isOpen && (
        <div
          className="text-center grid place-content-center gap-2 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
       bg-red-200 text-red-800  w-160 rounded-[10px] border-2 border-red-800 z-50 py-10"
        >
          <h2 className="text-5xl! py-3 first-letter:uppercase">Warning!!!</h2>
          <p className="text-2xl! first-letter:uppercase">
            are you sure you want to delete this character?
          </p>
          <p className="text-3xl! underline first-letter:uppercase">
            this action cannot be undone.
          </p>
          <div className="flex gap-4 justify-center pt-6">
            <Button
              color="red"
              buttonText="Delete Character"
              onClick={() => onDelete()}
              aria-label="Open menu"
              aria-expanded={isOpen}
            ></Button>
            <Button
              onClick={() => setIsOpen(false)}
              aria-label="Open menu"
              aria-expanded={isOpen}
              color="whiteRed"
              buttonText="Cancel"
            ></Button>
          </div>
        </div>
      )}

      <section className=" flex flex-col lg:grid lg:grid-rows-[auto_auto] lg:grid-cols-[1fr_auto] gap-2 lg:p-4 lg:bg-main-100/60 lg:rounded-[10px] lg:*:bg-light-100 *:rounded-[10px]  *:bg-main-100/30 *:p-2   lg:*:border-2 lg:*:border-main-300 lg:*:p-2">
        <div className=" lg:grid lg:grid-cols-2 col-span-3 py-4 lg:py-0">
          {/* character name */}
          <div className="group grid gap-2 w-full grid-cols-[30%_70%]">
            <div className="min-w-0 flex flex-col">
              <UploadImg
                imgId={characterPk}
                imageFile={imageFile}
                existingUrl={
                  c.imageUrl ? `/api/character-images/${c.imageUrl}` : ""
                }
                setImageFile={setImageFile}
                disabled={!isOwner}
                square={true}
              />
            </div>
            <label
              htmlFor="character-name"
              className="group flex w-full flex-col-reverse"
            >
              <span className="mt-1 text-2xl uppercase tracking-[0.25em] text-main-300 transition-colors group-focus-within:text-main-400">
                Character name
              </span>
              <input
                disabled={!isOwner}
                id="character-name"
                name="character_name"
                type="text"
                maxLength={50}
                value={c.name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder="Give your character a name"
                className="w-full border-b-3 border-main-300 bg-transparent px-2 pb-1 text-4xl
            placeholder:text-main-300/40
            transition-colors focus:border-main-400 focus:outline-none"
              />
            </label>
          </div>

          <CharacterInfo
            disabled={!isOwner}
            info={c.info}
            onInfoChange={(key, value) => setIn("info", key, value)}
            level={c.level}
            onLevelChange={handleLevelChange}
          />
        </div>

        <section className="grid gap-4 rounded-[10px] ">
          <section className="flex flex-col gap-2 p-2 rounded-[10px] bg-light-100 lg:bg-main-100/30 ">
            <div className="grid grid-cols-[auto_1fr] w-fit items-center ">
              <output className="bg-light-100 block text-2xl w-10 h-10 text-center place-content-center border-2 border-main-300 mr-2 rounded-[10px]">
                {formatBonus(proficiencyBonus)}
              </output>
              Proficiency bonus
            </div>

            <label
              htmlFor="inspiration"
              className="grid grid-cols-[auto_1fr] w-fit items-center "
            >
              <input
                disabled={!isOwner}
                className="cursor-pointer appearance-none border-2 border-main-300 bg-light-100
              checked:bg-main-300 checked:shadow-[inset_0_0_0_4px_white]
              focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-main-300
              size-10 rounded-[10px] mr-2"
                id="inspiration"
                name="inspiration"
                type="checkbox"
                checked={c.inspiration}
                onChange={() => setField("inspiration", !c.inspiration)}
              />
              Inspiration
            </label>
          </section>

          {ABILITIES.map(({ name, skills }) => (
            <AbilityComp
              disabled={!isOwner}
              key={name}
              ability={name}
              skills={skills}
              score={c.scores[name]}
              onScoreChange={(ability, value) =>
                setIn("scores", ability, value)
              }
              proficient={c.proficient}
              onToggle={(key) => toggleIn("proficient", key)}
              proficiencyBonus={proficiencyBonus}
            />
          ))}
        </section>

        <section className="grid gap-2">
          <CombatStats
            disabled={!isOwner}
            combat={c.combat}
            onCombatChange={(key, value) => setIn("combat", key, value)}
            deathSaves={c.deathSaves}
            onDeathSaveToggle={toggleDeathSave}
            dexterityScore={c.scores.dexterity}
          />
          <AttacksComp
            disabled={!isOwner}
            attacks={c.attacks}
            onAttackChange={changeAttack}
            onAddAttack={addAttack}
            onRemoveAttack={removeAttack}
            scores={c.scores}
            proficiencyBonus={proficiencyBonus}
            notes={c.attackNotes}
            onNotesChange={(value) => setField("attackNotes", value)}
            ABILITIES={ABILITIES}
          />
          <EquipmentComp
            disabled={!isOwner}
            coins={c.coins}
            onCoinChange={(coin, value) => setIn("coins", coin, value)}
            list={c.equipment}
            onListChange={(value) => setField("equipment", value)}
          />
        </section>

        <article className="grid gap-2 md:grid-cols-2 md:col-span-2 lg:grid-cols-2 lg:col-span-2">
          <LinedTextarea
            disabled={!isOwner}
            label="personality trait"
            value={c.personality.traits}
            setValue={(v) => setIn("personality", "traits", v)}
          />
          <LinedTextarea
            disabled={!isOwner}
            label="bonds"
            value={c.personality.bonds}
            setValue={(v) => setIn("personality", "bonds", v)}
          />
          <LinedTextarea
            disabled={!isOwner}
            label="ideals"
            value={c.personality.ideals}
            setValue={(v) => setIn("personality", "ideals", v)}
          />
          <LinedTextarea
            disabled={!isOwner}
            label="flaws"
            value={c.personality.flaws}
            setValue={(v) => setIn("personality", "flaws", v)}
          />
        </article>
      </section>

      {/* appearance section*/}
      <section className="flex flex-col lg:grid lg:grid-rows-[auto_auto] lg:grid-cols-[1fr_auto] gap-4 lg:p-4 lg:bg-main-100/60 lg:rounded-[10px] lg:*:bg-light-100 *:rounded-[10px]  *:bg-main-100/30 *:p-2   lg:*:border-2 lg:*:border-main-300 lg:*:p-2">
        <div className="md:col-span-2 lg:col-span-2">
          <CharacterInfo
            disabled={!isOwner}
            info={c.appearance}
            onInfoChange={(key, value) => setIn("appearance", key, value)}
          />
        </div>

        <article className="grid gap-2 md:grid-cols-2 md:col-span-2 lg:grid-cols-2 lg:col-span-2">
          <div className="grid grid-rows-2 items-stretch gap-2">
            <LinedTextarea
              disabled={!isOwner}
              label="backstory"
              value={c.backstory}
              setValue={(v) => setField("backstory", v)}
            />
            <LinedTextarea
              disabled={!isOwner}
              label="Allies and Organizations"
              value={c.alliesAndOrganizations}
              setValue={(v) => setField("alliesAndOrganizations", v)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <LinedTextarea
              disabled={!isOwner}
              label="appearance notes"
              value={c.appearanceNotes}
              setValue={(v) => setField("appearanceNotes", v)}
            />
            <LinedTextarea
              disabled={!isOwner}
              label="features"
              value={c.features}
              setValue={(v) => setField("features", v)}
            />
            <LinedTextarea
              disabled={!isOwner}
              label="treasure"
              value={c.treasure}
              setValue={(v) => setField("treasure", v)}
            />
          </div>
        </article>
      </section>
      <section className="flex flex-col lg:grid lg:grid-rows-auto lg:grid-cols-2 gap-4 lg:p-4 lg:bg-main-100/60 lg:rounded-[10px] lg:*:bg-light-100 *:rounded-[10px]  *:bg-main-100/30 *:p-2   lg:*:border-2 lg:*:border-main-300 lg:*:p-2 ">
        <article className="grid gap-2 md:grid-cols-[1fr_2fr] md:col-span-2 lg:grid-cols-[1fr_2fr] lg:col-span-2">
          <CantripsComp
            disabled={!isOwner}
            cantrips={c.cantrips}
            onChangeCantrip={changeCantrip}
            onRemoveCantrip={removeCantrip}
            onAddCantrip={addCantrip}
          ></CantripsComp>

          <SpellsComp
            disabled={!isOwner}
            spellcasting={c.spellcasting}
            onChangeSpell={changeSpell}
            onRemoveSpell={removeSpell}
            onAddSpell={addSpell}
            scores={c.scores}
            proficiencyBonus={proficiencyBonus}
            ABILITIES={ABILITIES}
          ></SpellsComp>
        </article>
      </section>
      {isOwner && (
        <>
          {isDead && <YouDied />}
          {isStable && <Stabilized />}
        </>
      )}
    </MainLayout>
  );
}

export default Character;
