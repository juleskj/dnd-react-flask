import MainLayout from "../../layouts/MainLayout";
import { useParams, useSearchParams, useNavigate } from "react-router";
import Breadcrumb from "../../components/navigation/BreadCrumb";
import GoToPageCard from "../../components/GoToPageCard";
import EditButton from "../../components/EditButton";
import SessionsOverview from "../../components/SessionsOverview";
import { useState, useEffect } from "react";
import AddButton from "../../components/AddButton";
import JoinButton from "../../components/JoinButton";
import AddNoteSVG from "../../assets/text-edit.svg";
import ConfirmDelete from "../../components/ConfirmDelete";

function SessionEntry() {
  const { campaignSlug, sessionSlug } = useParams();
  const [session, setSession] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [openInputField, setOpenInputField] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [playerNote, setPlayerNote] = useState([]);
  const [playerNoteInput, setPlayerNoteInput] = useState("");
  const [participants, setParticipants] = useState([]);
  const [isParticipating, setIsParticipating] = useState(true);

  const [sessions, setSessions] = useState([]);

  const [searchParams] = useSearchParams();

  const campaign_pk = searchParams.get("campaign_id");
  const session_pk = searchParams.get("session_id");
  const navigate = useNavigate();

  useEffect(() => {
    async function getSession() {
      if (!session_pk) return;

      try {
        const response = await fetch(`/api/get-session/${session_pk}`, { credentials: "include" });

        if (!response.ok) {
          throw new Error("Could not fetch session");
        }

        const data = await response.json();
        setIsParticipating(data.is_user_participating_in_session);
        setSession(data.session);
        setParticipants(data.participants);
        setPlayerNote(data.player_note);
        setIsOwner(data.is_user_creator);
      } catch (error) {
        console.error("Error fetching session:", error);
      }
    }

    async function getSessions() {
      if (!campaign_pk) return;

      try {
        const response = await fetch(`/api/get-sessions?campaign_pk=${campaign_pk}&limit=3`, { credentials: "include" });

        if (!response.ok) {
          throw new Error("Could not fetch sessions");
        }

        const data = await response.json();
        setSessions(data.sessions);
      } catch (error) {
        console.error("Error fetching previous sessions:", error);
      }
    }
    getSession();
    getSessions();
  }, [campaign_pk, session_pk]);

  async function deleteSession() {
    try {
      const response = await fetch(`/api/delete-session/${session_pk}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Could not delete session");
      }
      navigate(`/campaigns/${campaignSlug}/sessions?campaign_id=${campaign_pk}`);
    } catch (error) {
      console.error("Error deleting session:", error);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch (error) {
      console.error("Could not copy link:", error);
    }
  }

  async function participateInSession() {
    try {
      const response = await fetch(`/api/join-session/${session_pk}`, {
        method: "POST",
        credentials: "include",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not join session");
      }

      setIsParticipating(true);
    } catch (error) {
      console.error("Error join session:", error);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const response = await fetch(`/api/create-player-note/${session_pk}`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ player_note: playerNoteInput }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not create player note");
      }
      setPlayerNote({ player_note_text: data.player_note });
      setPlayerNoteInput("");
      setOpenInputField(false);
    } catch (error) {
      console.error("Error creating player_note:", error);
    }
  }

  return (
    <MainLayout headerTitle={session.session_name} color="purple">
      <ConfirmDelete isOpen={isOpen} deleteText="Are you sure you want to delete this session" onDelete={deleteSession} setIsOpen={setIsOpen}></ConfirmDelete>
      <Breadcrumb />
      <div className="flex justify-between gap-2 mb-4">
        <div className="w-40 sm:w-60">
          <AddButton btnText="Copy link invite" icon="copy" onClick={copyLink} />
        </div>
        {!isParticipating && <JoinButton onClick={participateInSession} text="Join session" />}
      </div>
      <section className="grid gap-6 border-solid border-2 rounded-lg p-6">
        <header className="flex justify-between">
          <div className="min-w-120">
            <p>
              {new Date(session.session_date).toLocaleString("da-DK", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
            <span className="flex gap-1 mt-6">
              <p>Campaign:</p>
              <p>{campaignSlug}</p>
            </span>
            <h1 className="text-5xl!">{session.session_name}</h1>
          </div>
          {isOwner && (
            <EditButton
              side="right"
              onEdit={() => {
                navigate(`/campaigns/${campaignSlug}/sessions/edit-session?campaign_id=${campaign_pk}&session_id=${session_pk}`);
              }}
              onDelete={() => setIsOpen(true)}
            />
          )}
        </header>
        <section>
          <p className="max-w-lg">{session.session_description}</p>
        </section>
        {session.session_dm_notes && (
          <div>
            <p className="text-lg! font-semibold">DM notes (private): </p>
            <p> {session.session_dm_notes}</p>
          </div>
        )}
        {playerNote ? (
          <div>
            <p className="text-lg! font-semibold">Player notes: </p>
            <p>{playerNote.player_note_text}</p>
          </div>
        ) : !openInputField ? (
          <button onClick={() => setOpenInputField(true)} className="flex cursor-pointer text-lg! underline gap-2 items-center">
            Add a note <img className="h-10" src={AddNoteSVG} alt="text edit icon" />
          </button>
        ) : (
          <form className="sm:flex items-end gap-2" onSubmit={handleSubmit}>
            <textarea
              rows={7}
              className="w-full sm:w-3/4 font-sans resize-none rounded-[10px] border-2 border-teal-800 bg-gray-100 px-5 py-3 text-base text-gray-900 placeholder:text-gray-500 transition focus:outline-none focus:ring-4 focus:ring-teal-800/20"
              id="player-note"
              name="player_note"
              value={playerNoteInput}
              onChange={(e) => setPlayerNoteInput(e.target.value)}
              required
            />

            <button className="text-light-100 bg-main-300  p-2 rounded-[10px] w-fit cursor-pointer" type="submit">
              Submit
            </button>
          </form>
        )}
        <section className="grid md:grid-cols-3 gap-3"></section>
        <section>
          <p className="text-lg! font-semibold">Participants:</p>
          {participants.length > 0 && participants.map((participant) => <p key={participant.user_username}>{participant.user_username}</p>)}
        </section>
      </section>
      {campaign_pk && (
        <section className="my-12">
          <h3 className="font-heading text-3xl! mb-2">Previous sessions</h3>
          <SessionsOverview isResponsive sessions={sessions} />
        </section>
      )}
    </MainLayout>
  );
}

export default SessionEntry;
