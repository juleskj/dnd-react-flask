import { useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import CampaignCard from "../../components/CampaignCard";
import AddWikiBtn from "../../components/wiki/AddWikiBtn";
import { useEffect } from "react";
import userPermissions from "../../utils/userPermissions";

function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const { isDM, loading } = userPermissions();

  function addCampaign(title) {
    const newCampaign = {
      campaign_pk: crypto.randomUUID(),
      campaign_name: title,
      slug: title.toLowerCase().replace(/\s+/g, "-"),
    };
    // later save to local storage
    setCampaigns((prev) => [...prev, newCampaign]);
  }

  useEffect(() => {
    async function getCampaigns() {
      try {
        const response = await fetch("/api/get-campaigns", {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Could not fetch campaigns");
        }

        const data = await response.json();
        setCampaigns(data.campaigns);
      } catch (error) {
        console.error("Error fetching campaigns:", error);
      }
    }
    getCampaigns();
  }, []);

  return (
    <MainLayout headerTitle="Campaigns" color="teal">
      {!loading && isDM && (
        <AddWikiBtn
          btnText="Create new campaign"
          onAdd={addCampaign}
          api="create-campaign"
        />
      )}
      <section className="grid md:grid-cols-2 gap-y-4 gap-x-8 my-8">
        {campaigns.map((campaign) => (
          <CampaignCard
            key={campaign.campaign_pk}
            id={campaign.campaign_pk}
            campaignName={campaign.campaign_name}
            slug={`${campaign.campaign_name}?campaign_id=${campaign.campaign_pk}`}
          />
        ))}
      </section>
    </MainLayout>
  );
}

export default Campaigns;
