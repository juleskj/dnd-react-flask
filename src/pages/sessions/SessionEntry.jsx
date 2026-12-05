import MainLayout from "../../layouts/MainLayout";
import { useParams, useSearchParams, useNavigate } from "react-router";
import Breadcrumb from "../../components/navigation/BreadCrumb";
import GoToPageCard from "../../components/GoToPageCard";
import EditButton from "../../components/EditButton";
import SessionsOverview from "../../components/SessionsOverview";
import { useState, useEffect } from "react";

function SessionEntry() {
  const { campaignSlug, sessionSlug } = useParams();
  const [session, setSession] = useState([]);

  const [sessions, setSessions] = useState([]);

  const [searchParams] = useSearchParams();

  const campaign_pk = searchParams.get("campaign_id");
  const session_pk = searchParams.get("session_id");
  const navigate = useNavigate();

  useEffect(() => {
    async function getSession() {
      if (!session_pk) return;

      try {
        const response = await fetch(`/api/get-session?session_pk=${session_pk}`, { credentials: "include" });

        if (!response.ok) {
          throw new Error("Could not fetch session");
        }

        const data = await response.json();
        setSession(data.session);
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
      navigate(`/campaigns/${campaignSlug}/sessions`);
    } catch (error) {
      console.error("Error deleting session:", error);
    }
  }

  return (
    <MainLayout headerTitle={session.session_name} color="purple">
      <Breadcrumb />
      <section className="grid gap-6 border-solid border-2 rounded-lg p-6">
        <header className="flex justify-between">
          <div>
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
          <EditButton
            side="right"
            onEdit={() => {
              navigate(`/campaigns/${campaignSlug}/sessions/edit-session?campaign_id=${campaign_pk}&session_id=${session_pk}`);
            }}
            onDelete={deleteSession}
          />
        </header>
        <section>
          <p className="max-w-lg">{session.session_description}</p>
        </section>
        {session.session_player_notes && (
          <div>
            <p>DM notes (private): </p>
            <p> {session.session_dm_notes}</p>
          </div>
        )}
        {session.session_player_notes && (
          <div>
            <p>Player notes: </p>
            <p>{session.session_player_notes}</p>
          </div>
        )}
        <section className="grid md:grid-cols-3 gap-3">
          <GoToPageCard cardTitle="Sargeras" additionalText="NPC" color="teal" />
          <GoToPageCard cardTitle="Sargeras" additionalText="NPC" color="teal" />
          <GoToPageCard cardTitle="Sargeras" additionalText="NPC" color="teal" />
          <GoToPageCard cardTitle="Sargeras" additionalText="NPC" color="teal" />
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
