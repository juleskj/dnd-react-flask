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
      {value ? (
        <Link
          to={value}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm! border-2 border-main-300 p-3 rounded-[10px] flex gap-2 items-center w-fit"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 576 512"
            className="w-5 h-5"
          >
            <path
              fill="current"
              d="M419.5 96c-16.6 0-32.7 4.5-46.8 12.7-15.8-16-34.2-29.4-54.5-39.5 28.2-24 64.1-37.2 101.3-37.2 86.4 0 156.5 70 156.5 156.5 0 41.5-16.5 81.3-45.8 110.6l-71.1 71.1c-29.3 29.3-69.1 45.8-110.6 45.8-86.4 0-156.5-70-156.5-156.5 0-1.5 0-3 .1-4.5 .5-17.7 15.2-31.6 32.9-31.1s31.6 15.2 31.1 32.9c0 .9 0 1.8 0 2.6 0 51.1 41.4 92.5 92.5 92.5 24.5 0 48-9.7 65.4-27.1l71.1-71.1c17.3-17.3 27.1-40.9 27.1-65.4 0-51.1-41.4-92.5-92.5-92.5zM275.2 173.3c-1.9-.8-3.8-1.9-5.5-3.1-12.6-6.5-27-10.2-42.1-10.2-24.5 0-48 9.7-65.4 27.1L91.1 258.2c-17.3 17.3-27.1 40.9-27.1 65.4 0 51.1 41.4 92.5 92.5 92.5 16.5 0 32.6-4.4 46.7-12.6 15.8 16 34.2 29.4 54.6 39.5-28.2 23.9-64 37.2-101.3 37.2-86.4 0-156.5-70-156.5-156.5 0-41.5 16.5-81.3 45.8-110.6l71.1-71.1c29.3-29.3 69.1-45.8 110.6-45.8 86.6 0 156.5 70.6 156.5 156.9 0 1.3 0 2.6 0 3.9-.4 17.7-15.1 31.6-32.8 31.2s-31.6-15.1-31.2-32.8c0-.8 0-1.5 0-2.3 0-33.7-18-63.3-44.8-79.6z"
            />
          </svg>
          <p>Open on D&amp;D Beyond</p>
        </Link>
      ) : (
        <p className={` text-sm! text-main-200`}>
          Make sure the character is set to Public in D&D Beyond, otherwise
          other players can't open it.
        </p>
      )}
    </div>
  );
}
