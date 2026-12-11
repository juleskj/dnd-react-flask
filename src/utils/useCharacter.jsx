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
  level, //  1-9
  prepared: false,
  notes: "",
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
  appearance: { age: "", height: "", weight: "", eyes: "", skin: "", hair: "" },
  scores: Object.fromEntries(ABILITIES.map(({ name }) => [name, "10"])),
  proficient: {}, // e.g. { "strength-athletics": true }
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
  personality: { traits: "", ideals: "", bonds: "", flaws: "" },
  cantrips: [newCantrip(), newCantrip(), newCantrip()],
  spellcasting: {
    ability: "intelligence",
    spells: [newSpell(), newSpell()],
  },
});

export function useCharacter(characterPk) {
  const [character, setCharacter] = useState(createCharacter);
  const [loadedPk, setLoadedPk] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const url = `/api/character-sheet/${characterPk}`;

  const [saveStatus, setSaveStatus] = useState("");
  const lastSaved = useRef("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadCharacter() {
      setLoading(true);
      setError(null);
      setLoadedPk(null);

      try {
        const res = await fetch(url, {
          signal: controller.signal,
          credentials: "include",
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Could not load character");
        }

        const defaults = createCharacter();
        const merged = { ...defaults, ...data.sheet };

        for (const group of GROUPS) {
          merged[group] = {
            ...defaults[group],
            ...data.sheet[group],
          };
        }

        lastSaved.current = JSON.stringify(merged);
        setCharacter(merged);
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

    if (!characterPk) {
      setError("Missing character ID");
      setLoading(false);
      return;
    }

    loadCharacter();

    return () => controller.abort();
  }, [characterPk, url]);

  // autosave after 2s pause, but never before the sheet has loaded
  useEffect(() => {
    if (loadedPk !== characterPk) return;

    const body = JSON.stringify(character);
    if (body === JSON.stringify(JSON.parse(lastSaved.current))) return;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sheet: character }),
        });
        if (!res.ok) throw new Error((await res.json()).error);
        lastSaved.current = body;
        setSaveStatus("saved");
      } catch (error) {
        console.error("Could not save sheet:", error);
        setSaveStatus("error");
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [character, loadedPk, characterPk, url]);

  useEffect(() => {
    if (saveStatus !== "saved") return;
    const timer = setTimeout(() => setSaveStatus(""), 3000);
    return () => clearTimeout(timer);
  }, [saveStatus]);

  const setField = (field, value) =>
    setCharacter((prev) => ({ ...prev, [field]: value }));

  const setIn = (group, key, value) =>
    setCharacter((prev) => ({
      ...prev,
      [group]: { ...prev[group], [key]: value },
    }));

  const toggleIn = (group, key) =>
    setCharacter((prev) => ({
      ...prev,
      [group]: { ...prev[group], [key]: !prev[group][key] },
    }));

  const toggleDeathSave = (type, index) =>
    setCharacter((prev) => ({
      ...prev,
      deathSaves: {
        ...prev.deathSaves,
        [type]: prev.deathSaves[type].map((v, i) => (i === index ? !v : v)),
      },
    }));

  const addAttack = () =>
    setCharacter((prev) => ({
      ...prev,
      attacks: [...prev.attacks, newAttack()],
    }));

  const addCantrip = () =>
    setCharacter((prev) => ({
      ...prev,
      cantrips: [...prev.cantrips, newCantrip()],
    }));

  const changeAttack = (id, field, value) =>
    setCharacter((prev) => ({
      ...prev,
      attacks: prev.attacks.map((a) =>
        a.id === id ? { ...a, [field]: value } : a,
      ),
    }));

  const changeCantrip = (id, field, value) =>
    setCharacter((prev) => ({
      ...prev,
      cantrips: prev.cantrips.map((c) =>
        c.id === id ? { ...c, [field]: value } : c,
      ),
    }));

  const removeAttack = (id) =>
    setCharacter((prev) => ({
      ...prev,
      attacks: prev.attacks.filter((a) => a.id !== id),
    }));

  const removeCantrip = (id) =>
    setCharacter((prev) => ({
      ...prev,
      cantrips: prev.cantrips.filter((c) => c.id !== id),
    }));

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
        spells: prev.spellcasting.spells.map((s) =>
          s.id === id ? { ...s, [field]: value } : s,
        ),
      },
    }));

  const removeSpell = (id) =>
    setCharacter((prev) => ({
      ...prev,
      spellcasting: {
        ...prev.spellcasting,
        spells: prev.spellcasting.spells.filter((s) => s.id !== id),
      },
    }));

  return {
    character,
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
  };
}
