import MainLayout from "../../layouts/MainLayout";
import { useParams, useSearchParams } from "react-router";
import fromSlug from "../../utils/FromSlug";
import GoToPageCard from "../../components/GoToPageCard";
import AddButton from "../../components/AddButton";
import SessionsOverview from "../../components/SessionsOverview";
import { useEffect, useState } from "react";
import userPermissions from "../../utils/userPermissions";
import JoinButton from "../../components/JoinButton";

import GoBack from "../../components/navigation/GoBackBTN";
import RelationshipPicker from "../../components/character-sheet/RelationshipPicker";
import useFetch from "../../utils/useFetch";
import toSlug from "../../utils/ToSlug";

function SingleCampaign() {
  const { slug } = useParams();
  const campaignSlug = slug ?? "";
  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [isInCampaign, setIsInCampaign] = useState(true);
  const { isDM, loading } = userPermissions();
  const [searchParams] = useSearchParams();

  const [myWikis, setMyWikis] = useState([]);
  const [campaignWikis, setCampaignWikis] = useState([]);

  const campaign_pk = searchParams.get("campaign_id");

  // get all the wikies the user owns
  const { data: wikiData } = useFetch("/api/create-wiki");

  // get the wikies that already is in a campaign
  const { data: campaignWikiData } = useFetch(
    campaign_pk ? `/api/wiki-in-campaign/${campaign_pk}` : null,
  );

  useEffect(() => {
    if (wikiData) {
      setMyWikis(wikiData.wikis ?? wikiData);
    }
  }, [wikiData]);

  useEffect(() => {
    if (campaignWikiData) {
      setCampaignWikis(campaignWikiData.wikis ?? []);
    }
  }, [campaignWikiData]);

  const { data: user } = useFetch("/api/get-user");

  console.log(user);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch (error) {
      console.error("Could not copy link:", error);
    }
  }

  async function removeWikiFromCampaign(wikiPk) {
    console.log(wikiPk);
    const response = await fetch("/api/wiki-in-campaign", {
      method: "DELETE",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        campaign_fk: campaign_pk,
        wiki_fk: wikiPk,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not remove wiki");
    }

    setCampaignWikis((previous) =>
      previous.filter((item) => item.wiki_pk !== wikiPk),
    );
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
        setSessionsLoading(true);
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
    getSessions();
  }, [campaign_pk]);

  useEffect(() => {
    if (!campaign_pk) return;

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
    getCampaign();
  }, [campaign_pk]);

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
        <div className=" grid gap-3">
          <GoToPageCard
            cardTitle="See all active characters"
            link={`/campaigns/${campaign_pk}/characters`}
          />

          {isDM && (
            <RelationshipPicker
              title="Campaign wiki"
              items={myWikis}
              selectedItems={campaignWikis}
              itemId="wiki_pk"
              itemName="wiki_name"
              buttonText="Add wiki"
              emptyText="No wikis available"
              selectedEmptyText="No wikis added to this campaign"
              endpoint="/api/wiki-in-campaign"
              getBody={(item) => ({
                campaign_fk: campaign_pk,
                wiki_fk: item.wiki_pk,
              })}
              onChange={(updatedWikis) => setCampaignWikis(updatedWikis)}
              onRemove={removeWikiFromCampaign}
              onlyOnePick={true}
              canRemove={(wiki) =>
                String(wiki.user_fk) === String(user?.user?.user_pk)
              }
            />
          )}
          {campaignWikis.length > 0
            ? campaignWikis.map((wiki) => (
                <GoToPageCard
                  key={wiki.wiki_pk}
                  cardTitle={wiki.wiki_name}
                  link={`${encodeURIComponent(toSlug(wiki.wiki_name))}`}
                  isAWikiLink
                  additionalText="Go to wiki"
                />
              ))
            : !isDM && (
                <article
                  className="flex flex-col  justify-between py-10 px-4 rounded-[10px]
              w-full border-2 border-dashed border-accent-300 bg-accent-100/40 text-accent-400"
                >
                  <h3 className="first-letter:capitalize">
                    no wiki has not been chosen yet
                  </h3>
                </article>
              )}
        </div>
      </section>
    </MainLayout>
  );
}

export default SingleCampaign;
