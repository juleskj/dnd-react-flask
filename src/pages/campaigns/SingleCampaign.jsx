import MainLayout from "../../layouts/MainLayout";
import { Link, useParams, useSearchParams } from "react-router";
import fromSlug from "../../utils/FromSlug";
import GoToPageCard from "../../components/GoToPageCard";
import AddButton from "../../components/AddButton";
import SessionsOverview from "../../components/SessionsOverview";
import { useEffect, useState } from "react";
import userPermissions from "../../utils/userPermissions";
import JoinButton from "../../components/JoinButton";

import GoBack from "../../components/navigation/GoBackBTN";

function SingleCampaign() {
  const { slug } = useParams();
  const campaignSlug = slug ?? "";
  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [isInCampaign, setIsInCampaign] = useState(true);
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

  async function joinCampaign() {
    try {
      const response = await fetch(`/api/join-campaign/${campaign_pk}`, {
        method: "POST",
        credentials: "include",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not join campaign");
      }

      setIsInCampaign(true);
    } catch (error) {
      console.error("Error joining campaign:", error);
    }
  }

  useEffect(() => {
    if (!campaign_pk) return;
    async function getSessions() {
      try {
        const response = await fetch(
          `/api/get-sessions?campaign_pk=${campaign_pk}&limit=3`,
          { credentials: "include" },
        );
        if (!response.ok) {
          throw new Error("Could not fetch sessions");
        }

        const data = await response.json();
        setSessions(data.sessions);
      } catch (error) {
        console.error("Error fetching sessions:", error);
      } finally {
        setSessionsLoading(false);
      }
    }
    async function getCampaign() {
      try {
        const response = await fetch(`/api/get-campaign/${campaign_pk}`, {
          credentials: "include",
        });
        if (!response.ok) {
          throw new Error("Could not fetch campaign");
        }

        const data = await response.json();
        setIsInCampaign(data.is_user_in_campaign);
      } catch (error) {
        console.error("Error fetching campaign:", error);
      }
    }
    getSessions();
    getCampaign();
  }, [campaign_pk, isDM]);

  return (
    <MainLayout headerTitle={fromSlug(campaignSlug)} color="teal">
      <div className="grid gap-10 mb-10">
        <GoBack fallback="/campaigns"></GoBack>
        <div className="flex justify-between gap-2">
          <div className="w-40 sm:w-60">
            <AddButton
              btnText="Copy link invite"
              icon="copy"
              onClick={copyLink}
            />
          </div>
          {!isInCampaign && <JoinButton onClick={joinCampaign} />}
        </div>
      </div>
      <section className="grid sm:grid-cols-2 gap-8">
        {sessionsLoading || loading ? (
          <p>Loading sessions...</p>
        ) : sessions.length === 0 && isDM ? (
          <div>
            <AddButton
              btnText="plan new session"
              link
              to={`sessions/new-session?campaign_id=${campaign_pk}`}
            />
          </div>
        ) : (
          <SessionsOverview sessions={sessions} />
        )}
        <div>
          <GoToPageCard
            cardTitle="See all active characters"
            link={`/campaigns/${campaign_pk}/characters`}
          />
          <GoToPageCard
            cardTitle="Forgotten Realms"
            link={fromSlug(campaignSlug)}
            isAWikiLink
            additionalText="Go to wiki"
          />
        </div>
      </section>
    </MainLayout>
  );
}

export default SingleCampaign;
