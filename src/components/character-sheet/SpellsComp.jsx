import AddButton from "../../components/AddButton";
import { getModifier, formatBonus } from "../../utils/Cals";

const row =
  "grid items-center gap-2 " +
  "grid-cols-[4.5rem_auto_auto_minmax(0,1fr)_2rem] " +
  "[grid-template-areas:'lvl_name_name_name_rm'_'abil_prof_bonus_dmg_dmg'] " +
  "sm:grid-cols-[minmax(0,2fr)_4.5rem_4.5rem_2.5rem_3rem_minmax(0,1.5fr)_2rem] " +
  "sm:[grid-template-areas:'name_lvl_abil_prof_bonus_dmg_rm']";

const headRow =
  "hidden sm:grid items-center gap-2 " +
  "sm:grid-cols-[minmax(0,2fr)_4.5rem_4.5rem_2.5rem_3rem_minmax(0,1.5fr)_2rem]";

const cell =
  "w-full min-w-0 rounded-md bg-main-100/40 px-2 py-1 text-base focus:outline-2 focus:outline-main-300 disabled:opacity-70";
const head = "text-xs uppercase tracking-widest text-main-300";

function SpellsComp({
  spellcasting,
  onChangeSpell,
  onRemoveSpell,
  onAddSpell,
  proficiencyBonus,
  scores,
  ABILITIES,
  disabled,
}) {
  const spells = [...spellcasting.spells].sort((a, b) => a.level - b.level);

  return (
    <section className="flex h-full w-full flex-col overflow-hidden rounded-[10px] border-2 border-main-300 bg-light-100">
      <div className="flex flex-col gap-2 p-4">
        {/* Column headers – only when the spells sit on one line */}
        <div className={headRow}>
          <span className={head}>Name</span>
          <span className={head}>Level</span>
          <span className={head}>Ability</span>
          <span className={`${head} text-center`}>Prof</span>
          <span className={`${head} text-center`}>Hit</span>
          <span className={head}>Damage</span>
          <span />
        </div>

        {spells.map((spell) => {
          const bonus =
            getModifier(scores[spell.ability]) +
            (spell.proficient ? proficiencyBonus : 0);

          return (
            <article
              key={spell.id}
              className={`${row} border-b border-main-100 pb-3 last:border-0 sm:border-0 sm:pb-0`}
            >
              <input
                disabled={disabled}
                type="text"
                aria-label="Spell name"
                placeholder="Spell name"
                value={spell.name}
                maxLength={50}
                onChange={(e) =>
                  onChangeSpell(spell.id, "name", e.target.value)
                }
                className={`${cell} [grid-area:name]`}
              />

              <select
                disabled={disabled}
                aria-label="Spell level"
                value={spell.level}
                onChange={(e) =>
                  onChangeSpell(spell.id, "level", Number(e.target.value))
                }
                className={`${cell} [grid-area:lvl]`}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    Lvl {lvl}
                  </option>
                ))}
              </select>

              <select
                disabled={disabled}
                aria-label="Spellcasting ability"
                value={spell.ability}
                onChange={(e) =>
                  onChangeSpell(spell.id, "ability", e.target.value)
                }
                className={`${cell} uppercase [grid-area:abil]`}
              >
                {ABILITIES.map(({ name }) => (
                  <option key={name} value={name}>
                    {name.slice(0, 3)}
                  </option>
                ))}
              </select>

              {/* Label text shows on mobile (no headers there), stays for screen readers on desktop */}
              <label className="flex cursor-pointer items-center justify-center gap-1.5 [grid-area:prof]">
                <input
                  disabled={disabled}
                  type="checkbox"
                  checked={spell.proficient}
                  onChange={() =>
                    onChangeSpell(spell.id, "proficient", !spell.proficient)
                  }
                  className="checkboxBase size-4 rounded-full"
                />
                <span className={`${head} sm:sr-only`}>Prof</span>
              </label>

              <div className="flex items-baseline justify-center gap-1 [grid-area:bonus]">
                <span className={`${head} sm:hidden`}>Hit</span>
                <output className="text-lg tabular-nums">
                  {formatBonus(bonus)}
                </output>
              </div>

              <input
                disabled={disabled}
                type="text"
                aria-label="Damage and type"
                placeholder="1d10 fire"
                maxLength={50}
                value={spell.damage}
                onChange={(e) =>
                  onChangeSpell(spell.id, "damage", e.target.value)
                }
                className={`${cell} placeholder:text-main-300/40 [grid-area:dmg]`}
              />

              {!disabled && (
                <button
                  type="button"
                  aria-label="Remove spell"
                  onClick={() => onRemoveSpell(spell.id)}
                  className="cursor-pointer text-main-300 hover:text-dark-100 h-5 w-5 "
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                    <path
                      className="text-dark-100"
                      fill="currentcolor"
                      d="M183.1 137.4C170.6 124.9 150.3 124.9 137.8 137.4C125.3 149.9 125.3 170.2 137.8 182.7L275.2 320L137.9 457.4C125.4 469.9 125.4 490.2 137.9 502.7C150.4 515.2 170.7 515.2 183.2 502.7L320.5 365.3L457.9 502.6C470.4 515.1 490.7 515.1 503.2 502.6C515.7 490.1 515.7 469.8 503.2 457.3L365.8 320L503.1 182.6C515.6 170.1 515.6 149.8 503.1 137.3C490.6 124.8 470.3 124.8 457.8 137.3L320.5 274.7L183.1 137.4z"
                    />
                  </svg>
                </button>
              )}
            </article>
          );
        })}
        <span className="py-2"></span>
        {!disabled && (
          <AddButton
            btnText="Add spell"
            type="button"
            onClick={() => onAddSpell(1)}
          />
        )}
      </div>

      <span className="mt-auto bg-main-100/60 py-1 text-center text-xs uppercase tracking-widest">
        Spells
      </span>
    </section>
  );
}

export default SpellsComp;
