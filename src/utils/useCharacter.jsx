import { useEffect, useRef, useState } from "react";

export const ABILITIES = [
  { name: "strength", skills: ["athletics"] },
  { name: "dexterity", skills: ["acrobatics", "sleight of hand", "stealth"] },
  { name: "constitution", skills: [] },
  {
    name: "intelligence",
    skills: ["arcana", "history", "investigation", "nature", "religion"],
  },
  {
    name: "wisdom",
    skills: [
      "animal handling",
      "insight",
      "medicine",
      "perception",
      "survival",
    ],
  },
  {
    name: "charisma",
    skills: ["deception", "intimidation", "performance", "persuasion"],
  },
];

const makeId = () =>
  crypto.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const newAttack = () => ({
  id: makeId(),
  name: "",
  ability: "strength",
  proficient: true,
  damage: "",
});

export const newCantrip = () => ({
  id: makeId(),
  name: "",
});

export const newSpell = (level = 1) => ({
  id: makeId(),
  name: "",
  level,
  prepared: false,
  ability: "strength",
  proficient: true,
  damage: "",
});

const GROUPS = [
  "info",
  "appearance",
  "scores",
  "combat",
  "coins",
  "personality",
  "deathSaves",
  "spellcasting",
];

export const createCharacter = () => ({
  name: "",
  characterLink: "",
  imageUrl: "",
  level: 1,
  inspiration: false,
  info: {
    class: "",
    background: "",
    playerName: "",
    race: "",
    alignment: "",
    xp: "",
  },
  backstory: "",
  alliesAndOrganizations: "",
  features: "",
  appearanceNotes: "",
  treasure: "",
  appearance: {
    age: "",
    height: "",
    weight: "",
    eyes: "",
    skin: "",
    hair: "",
  },
  scores: Object.fromEntries(ABILITIES.map(({ name }) => [name, "10"])),
  proficient: {},
  combat: {
    ac: "",
    speed: "",
    hpMax: "",
    hpCurrent: "",
    hpTemp: "",
    hitDice: "",
  },
  deathSaves: {
    successes: [false, false, false],
    failures: [false, false, false],
  },
  attacks: [newAttack(), newAttack(), newAttack()],
  attackNotes: "",
  coins: { cp: "", sp: "", ep: "", gp: "", pp: "" },
  equipment: "",
  personality: {
    traits: "",
    ideals: "",
    bonds: "",
    flaws: "",
  },
  cantrips: [newCantrip(), newCantrip(), newCantrip()],
  spellcasting: {
    ability: "intelligence",
    spells: [newSpell(), newSpell()],
  },
});

const mergeCharacter = (sheet = {}) => {
  const defaults = createCharacter();
  const merged = { ...defaults, ...sheet };

  for (const group of GROUPS) {
    merged[group] = {
      ...defaults[group],
      ...(sheet[group] || {}),
    };
  }

  return merged;
};

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read image"));

    reader.readAsDataURL(file);
  });

export function useCharacter(characterPk) {
  const [character, setCharacter] = useState(createCharacter);
  const [loadedPk, setLoadedPk] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [saveStatus, setSaveStatus] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState("");
  const [isOwner, setIsOwner] = useState(false);

  const lastSaved = useRef("");
  const characterRef = useRef(character);

  // Keep a current copy of the character for the upload effect.
  characterRef.current = character;

  const url = characterPk
    ? `/api/character-sheet/${encodeURIComponent(characterPk)}`
    : null;

  // LOAD CHARACTER
  useEffect(() => {
    if (!url) {
      setLoading(false);
      setError("Missing character ID");
      return;
    }

    const controller = new AbortController();

    async function loadCharacter() {
      setLoading(true);
      setError(null);
      setLoadedPk(null);
      setImageFile(null);
      setImageError("");
      setImageUploading(false);
      setIsOwner(false);
      try {
        const res = await fetch(url, {
          signal: controller.signal,
          credentials: "include",
          headers: { Accept: "application/json" },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Could not load character");
        }

        const merged = mergeCharacter(data.sheet);

        lastSaved.current = JSON.stringify(merged);
        setCharacter(merged);
        setIsOwner(Boolean(data.is_owner));
        setLoadedPk(characterPk);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCharacter();

    return () => controller.abort();
  }, [characterPk, url]);

  // AUTOSAVE CHARACTER AFTER 2 SECONDS
  useEffect(() => {
    if (
      !isOwner ||
      loadedPk !== characterPk ||
      !characterPk ||
      imageUploading
    ) {
      return;
    }

    const body = JSON.stringify(character);

    // Nothing has changed.
    if (body === lastSaved.current) return;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(url, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sheet: character }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Could not save character");
        }

        lastSaved.current = body;
        setSaveStatus("saved");
      } catch (err) {
        console.error("Could not save sheet:", err);
        setSaveStatus("error");
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [character, loadedPk, characterPk, url, imageUploading, isOwner]);

  // CLEAR "SAVED" STATUS AFTER 3 SECONDS
  useEffect(() => {
    if (saveStatus !== "saved") return;

    const timer = setTimeout(() => setSaveStatus(""), 3000);

    return () => clearTimeout(timer);
  }, [saveStatus]);

  // UPLOAD CHARACTER PORTRAIT
  useEffect(() => {
    if (
      !isOwner ||
      !imageFile ||
      loadedPk !== characterPk ||
      !characterPk ||
      !url
    ) {
      return;
    }

    const controller = new AbortController();

    async function uploadImage() {
      setImageUploading(true);
      setImageError("");

      // Save a snapshot of the sheet at the start of the upload.
      const sheetAtUpload = characterRef.current;

      try {
        const imageData = await fileToDataUrl(imageFile);

        const updatedSheet = {
          ...sheetAtUpload,
          image_data: imageData,
        };

        const res = await fetch(url, {
          method: "POST",
          credentials: "include",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sheet: updatedSheet }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Could not upload image");
        }

        // Get the saved filename from the backend.
        // This assumes Flask stores it in sheet.imageUrl.
        let filename = data.image_filename;

        if (!filename) {
          const updatedRes = await fetch(url, {
            credentials: "include",
            signal: controller.signal,
            headers: { Accept: "application/json" },
          });

          const updatedData = await updatedRes.json();

          if (!updatedRes.ok) {
            throw new Error(
              updatedData.error ||
                "Image saved, but could not reload character",
            );
          }

          filename = updatedData.sheet?.imageUrl;
        }

        if (!filename) {
          throw new Error(
            "Image uploaded, but the backend did not return the saved image filename",
          );
        }

        // Update only the image field so edits made during upload aren't lost.
        setCharacter((prev) => ({
          ...prev,
          imageUrl: filename,
        }));

        // The backend saved the sheet snapshot with the new filename.
        lastSaved.current = JSON.stringify({
          ...sheetAtUpload,
          imageUrl: filename,
        });

        setImageFile(null);
        setImageError("");
        setSaveStatus("saved");
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Could not upload image:", err);
          setImageError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setImageUploading(false);
        }
      }
    }

    uploadImage();

    return () => controller.abort();
  }, [imageFile, loadedPk, characterPk, url, isOwner]);

  // BASIC FIELD HELPERS
  const setField = (field, value) =>
    setCharacter((prev) => ({
      ...prev,
      [field]: value,
    }));

  const setIn = (group, key, value) =>
    setCharacter((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [key]: value,
      },
    }));

  const toggleIn = (group, key) =>
    setCharacter((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [key]: !prev[group][key],
      },
    }));

  const toggleDeathSave = (type, index) =>
    setCharacter((prev) => ({
      ...prev,
      deathSaves: {
        ...prev.deathSaves,
        [type]: prev.deathSaves[type].map((v, i) => (i === index ? !v : v)),
      },
    }));

  // ATTACKS
  const addAttack = () =>
    setCharacter((prev) => ({
      ...prev,
      attacks: [...prev.attacks, newAttack()],
    }));

  const changeAttack = (id, field, value) =>
    setCharacter((prev) => ({
      ...prev,
      attacks: prev.attacks.map((attack) =>
        attack.id === id ? { ...attack, [field]: value } : attack,
      ),
    }));

  const removeAttack = (id) =>
    setCharacter((prev) => ({
      ...prev,
      attacks: prev.attacks.filter((attack) => attack.id !== id),
    }));

  // CANTRIPS
  const addCantrip = () =>
    setCharacter((prev) => ({
      ...prev,
      cantrips: [...prev.cantrips, newCantrip()],
    }));

  const changeCantrip = (id, field, value) =>
    setCharacter((prev) => ({
      ...prev,
      cantrips: prev.cantrips.map((cantrip) =>
        cantrip.id === id ? { ...cantrip, [field]: value } : cantrip,
      ),
    }));

  const removeCantrip = (id) =>
    setCharacter((prev) => ({
      ...prev,
      cantrips: prev.cantrips.filter((cantrip) => cantrip.id !== id),
    }));

  // SPELLS
  const addSpell = (level = 0) =>
    setCharacter((prev) => ({
      ...prev,
      spellcasting: {
        ...prev.spellcasting,
        spells: [...prev.spellcasting.spells, newSpell(level)],
      },
    }));

  const changeSpell = (id, field, value) =>
    setCharacter((prev) => ({
      ...prev,
      spellcasting: {
        ...prev.spellcasting,
        spells: prev.spellcasting.spells.map((spell) =>
          spell.id === id ? { ...spell, [field]: value } : spell,
        ),
      },
    }));

  const removeSpell = (id) =>
    setCharacter((prev) => ({
      ...prev,
      spellcasting: {
        ...prev.spellcasting,
        spells: prev.spellcasting.spells.filter((spell) => spell.id !== id),
      },
    }));

  return {
    character,
    setCharacter,
    setField,
    setIn,
    toggleIn,
    toggleDeathSave,

    addAttack,
    changeAttack,
    removeAttack,

    addCantrip,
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
    imageUploading,
    imageError,
    isOwner,
  };
}
