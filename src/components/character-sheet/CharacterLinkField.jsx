import { useState } from "react";
import InputField from "../../components/InputField";
import { Link } from "react-router";

const ALLOWED_HOSTS = new Set(["dndbeyond.com", "www.dndbeyond.com", "ddb.ac"]);

const CHARACTER_PATH = /^\/characters\/(\d+)(?:\/([A-Za-z0-9]+))?\/?$/;
const MAX_URL_LENGTH = 300;

/** Returns a normalized D&D Beyond character URL, or null if invalid. */
export function cleanDdbUrl(raw) {
  const input = (raw ?? "").trim();
  if (!input || input.length > MAX_URL_LENGTH) return null;

  let url;
  try {
    url = new URL(input);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (!ALLOWED_HOSTS.has(url.hostname)) return null;
  if (url.username || url.password || url.port) return null;

  const match = CHARACTER_PATH.exec(url.pathname);
  if (!match) return null;

  const [, characterId, shareCode] = match;
  // Rebuild the URL: forces https and drops query strings/fragments
  return `https://${url.hostname}/characters/${characterId}${
    shareCode ? `/${shareCode}` : ""
  }`;
}

/**
 * D&D Beyond link field that works with autosave.
 * onChange is only called with a valid cleaned URL, or "" to clear it,
 * so half-typed links never reach the sheet state or the backend.
 *
 * Render it after the sheet has loaded, because the typed text starts from `value`.
 */
export default function CharacterLinkField({
  value,
  onChange,
  color = "dark",
  disabled,
}) {
  const [draft, setDraft] = useState(value ?? "");
  const [error, setError] = useState("");

  function handleChange(e) {
    const next = e.target.value;
    setDraft(next);

    if (next.trim() === "") {
      setError("");
      onChange("");
      return;
    }

    const cleaned = cleanDdbUrl(next);
    if (cleaned) {
      setError("");
      onChange(cleaned);
    }
  }

  // React's onBlur bubbles, so this fires when the input inside loses focus
  function handleBlur() {
    if (draft.trim() !== "" && !cleanDdbUrl(draft)) {
      setError(
        value
          ? "That isn't a valid D&D Beyond character link, so the previous link is still saved."
          : "That isn't a valid D&D Beyond character link, so it hasn't been saved.",
      );
    }
  }

  return (
    <div className="grid gap-y-2" onBlur={handleBlur}>
      {!disabled && (
        <>
          <InputField
            type="text"
            iDhtmlFor="character_link"
            inputName="character_link"
            labelText="Dnd beyond link:"
            placeholder="https://www.dndbeyond.com/characters/12345678"
            maxlength={MAX_URL_LENGTH}
            value={draft}
            onChange={handleChange}
            color={color}
          />
          {error && (
            <p role="alert" className="text-sm! text-red-600">
              {error}
            </p>
          )}
        </>
      )}
      {value && (
        <Link
          to={value}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm! border-2 border-main-300 p-3 rounded-[10px] flex gap-2 items-center w-fit"
        >
          {/* Your existing SVG */}
          <p>Open on D&amp;D Beyond</p>
        </Link>
      )}
      {!value && !disabled && (
        <p className="text-sm! text-main-200">
          Make sure the character is set to Public in D&D Beyond, otherwise
          other players can't open it.
        </p>
      )}
    </div>
  );
}
