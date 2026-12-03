import MainLayout from "../../layouts/MainLayout";
import { Link, useParams, useSearchParams } from "react-router";
import fromSlug from "../../utils/FromSlug";
import GoToPageCard from "../../components/GoToPageCard";
import AddButton from "../../components/AddButton";
import SessionsOverview from "../../components/SessionsOverview";
import { useEffect, useState } from "react";
import userPermissions from "../../utils/userPermissions";

function SingleCampaign() {
  const { slug } = useParams();
  const campaignSlug = slug ?? "";
  const [sessions, setSessions] = useState([]);
  const { isDM, loading } = userPermissions();
  const [searchParams] = useSearchParams();

  const campaign_pk = searchParams.get("campaign_id");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch (error) {
      console.error("Could not copy link:", error);
    }
  }

  useEffect(() => {
    if (!campaign_pk) return;
    async function getSessions() {
      try {
        const response = await fetch(`/api/get-sessions?campaign_pk=${campaign_pk}&limit=3`, { credentials: "include" });
        if (!response.ok) {
          throw new Error("Could not fetch campaigns");
        }

        const data = await response.json();
        setSessions(data.sessions);
      } catch (error) {
        console.error("Error fetching campaigns:", error);
      }
    }
    getSessions();
  }, [campaign_pk, isDM]);

  return (
    <MainLayout headerTitle={fromSlug(campaignSlug)} color="teal">
      <div className="grid gap-10 mb-10">
        <Link className="underline" to="/campaigns">
          Go back
        </Link>
        <AddButton btnText="Copy link invite" icon="copy" onClick={copyLink} />
      </div>
      <section className="grid sm:grid-cols-2 gap-8">
        {sessions.length < 1 && !loading && isDM ? (
          <div>
            <AddButton btnText="plan new session" link to={`sessions/new-session?campaign_id=${campaign_pk}`} />
          </div>
        ) : (
          <SessionsOverview sessions={sessions} />
        )}
        <div>
          <GoToPageCard cardTitle="See all active characters" link={"/character"} />
          <GoToPageCard cardTitle="Forgotten Realms" link={fromSlug(campaignSlug)} isAWikiLink additionalText="Go to wiki" />
        </div>
      </section>
    </MainLayout>
  );
}

export default SingleCampaign;
