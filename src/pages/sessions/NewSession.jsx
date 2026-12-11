import MainLayout from "../../layouts/MainLayout";
import Breadcrumb from "../../components/navigation/BreadCrumb";
import { Link, useSearchParams, useParams, useNavigate } from "react-router";
import InputField from "../../components/InputField";
import { useState, useEffect } from "react";
import ContextLinkWrapper from "../../components/wiki/ContextLinkWrapper";
import useScrollDirection from "../../utils/UseScrollDirection";

function NewSession() {
  const ENTRY_DATA = {
    session_date: "",
    session_name: "",
    session_description: "",
    session_dm_notes: "",
  };

  const [entry, setEntry] = useState(ENTRY_DATA);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const { slug } = useParams();
  const entryKey = `entry-data-session`;
  const MAX_TEXT = 10000;
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const campaign_pk = searchParams.get("campaign_id");
  const session_pk = searchParams.get("session_id");
  const scrollDirection = useScrollDirection();

  useEffect(() => {
    if (!session_pk) {
      const saved = localStorage.getItem(entryKey);

      if (saved) {
        try {
          setEntry({ ...ENTRY_DATA, ...JSON.parse(saved) });
        } catch (error) {
          console.error("Could not restore session draft:", error);
        }
      }
      return;
    }

    async function loadSession() {
      try {
        setLoading(true);

        const response = await fetch(`/api/get-session/${session_pk}`, { credentials: "include" });

        if (!response.ok) {
          throw new Error("Could not fetch session");
        }

        const data = await response.json();
        console.log("Fetched session:", data.session);
        setEntry({
          ...ENTRY_DATA,
          ...data.session,
          session_date: data.session.session_date ? new Date(data.session.session_date).toISOString().slice(0, 16) : "",
        });

        setIsEditing(true);
      } catch (error) {
        console.error("Error fetching session:", error);
      } finally {
        setLoading(false);
      }
    }

    loadSession();
  }, [session_pk, ENTRY_DATA, entryKey]);

  function updateField(field, value) {
    setEntry((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const formValues = Object.fromEntries(formData.entries());

    try {
      const endpoint = session_pk ? `/api/update-session/${session_pk}` : `/api/create-session/${campaign_pk}`;
      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...formValues }),
      });

      if (!response.ok) {
        throw new Error("Error creating session");
      }
      localStorage.removeItem(entryKey);
      navigate(`/campaigns/${slug}?campaign_id=${campaign_pk}`);
    } catch (error) {
      console.error("Error creating session:", error);
    }
  }

  return (
    <MainLayout headerTitle={isEditing ? "Edit session" : "New session"} color="purple">
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-6 max-w-1/2 *:bg-accent-100/30 *:p-2 *:m-0 *:rounded-[10px] items-stretch [&_p]:max-w-[65ch]  relative mb-8 mb:mb-0 lg:mb-0">
          <Breadcrumb />

          <InputField
            type="datetime-local"
            iDhtmlFor="date"
            inputName="date"
            labelText="Pick a date"
            required
            color="dark"
            value={entry.session_date}
            onChange={(e) => updateField("session_date", e.target.value)}
          ></InputField>
          <InputField
            type="text"
            placeholder="create a title"
            iDhtmlFor="session-title"
            inputName="title"
            labelText="Session title"
            required
            color="dark"
            value={entry.session_name}
            onChange={(e) => updateField("session_name", e.target.value)}
          ></InputField>
          <div className="grid gap-y-2">
            <label htmlFor="description" className="text-xl!">
              Description
            </label>
            <textarea
              name="description"
              placeholder="Write something..."
              maxLength={MAX_TEXT}
              rows={10}
              value={entry.session_description}
              onChange={(e) => updateField("session_description", e.target.value)}
              className="w-full font-sans resize-none rounded-[10px] border-2 border-teal-800 bg-gray-100 px-5 py-3 text-base text-gray-900 placeholder:text-gray-500 transition focus:outline-none focus:ring-4 focus:ring-teal-800/20"
            ></textarea>
          </div>
          <div className="grid gap-y-2">
            <label htmlFor="dm_notes" className="text-xl!">
              DM notes (private)
            </label>
            <textarea
              name="dm_notes"
              placeholder="Write something..."
              maxLength={MAX_TEXT}
              rows={7}
              value={entry.session_dm_notes}
              onChange={(e) => updateField("session_dm_notes", e.target.value)}
              className="w-full font-sans resize-none rounded-[10px] border-2 border-teal-800 bg-gray-100 px-5 py-3 text-base text-gray-900 placeholder:text-gray-500 transition focus:outline-none focus:ring-4 focus:ring-teal-800/20"
            ></textarea>
          </div>
        </div>
        <section className={`sticky [transition:transform_0.3s_ease-in,0.3s_linear]  ${scrollDirection === "down" ? "top-5" : "top-25"}`}>
          {/* <ContextLinkWrapper worldSlug={worldSlug} contextLinks={entry.context} categoriesEntries={categories} onChange={(context) => updateField("context", context)} /> */}
        </section>
        <div className="flex gap-4 mt-5 justify-end">
          <Link
            to={`/campaigns/${slug}/sessions?campaign_id=${campaign_pk}`}
            className="py-3 w-28 border-accent-300 border cursor-pointer text-accent-300 text-center rounded-md text-2xl! font-sans!"
          >
            cancel
          </Link>
          <button className="py-3 w-28 bg-accent-100 rounded-md cursor-pointer text-accent-300 text-2xl! font-sans!" type="submit">
            save
          </button>
        </div>
      </form>
    </MainLayout>
  );
}

export default NewSession;
