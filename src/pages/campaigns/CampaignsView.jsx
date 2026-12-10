import { useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import CampaignCard from "../../components/CampaignCard";
import AddWikiBtn from "../../components/wiki/AddWikiBtn";
import { useEffect } from "react";
import userPermissions from "../../utils/userPermissions";

function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const { isDM, loading } = userPermissions();

  // function addCampaign(title) {
  //   const newCampaign = {
  //     campaign_pk: crypto.randomUUID(),
  //     campaign_name: title,
  //     slug: title.toLowerCase().replace(/\s+/g, "-"),
  //   };
  //   // later save to local storage
  //   setCampaigns((prev) => [...prev, newCampaign]);
  // }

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
          setNewData={setCampaigns}
          createItem={(data) => ({
            campaign_pk: data.campaign_pk,
            campaign_name: data.campaign_name,
            slug: data.campaign_name.toLowerCase().replace(/\s+/g, "-"),
          })}
          // onAdd={addCampaign}
          inputName="title"
          api="/api/create-campaign"
          successHeader="campaign created"
          successMessage="your campaign has succsesfully been created"
          errorMessage="could not create campaign"
        />
      )}
      <section className="grid md:grid-cols-2 gap-y-4 gap-x-8 my-8">
        {campaigns.length > 0 ? (
          campaigns.map((campaign) => (
            <CampaignCard
              key={campaign.campaign_pk}
              id={campaign.campaign_pk}
              campaignName={campaign.campaign_name}
              slug={`${campaign.campaign_name}?campaign_id=${campaign.campaign_pk}`}
            />
          ))
        ) : isDM ? (
          <div
            id="wiki-worlds"
            className="flex flex-col gap-3 flex-1 rounded-[10px] bg-main-100/20 
        p-4 mt-4 lg:grid lg:grid-cols-3 lg:auto-rows-min lg:content-start"
          >
            <article
              className="flex flex-row items-center justify-between py-8 px-4 rounded-[10px]
                    w-full border-2 border-dashed border-main-300 bg-main-100/40 text-main-400"
            >
              <h3 className="first-letter:capitalize">Create a campaign</h3>
            </article>
          </div>
        ) : (
          <article
            className="flex flex-row items-center justify-between py-8 px-4 rounded-[10px]
                    w-full border-2 border-dashed border-main-300 bg-main-100/40 text-main-400"
          >
            <p>Contact the club's DM to get invited to your first campaign.</p>
          </article>
        )}
      </section>
    </MainLayout>
  );
}

export default Campaigns;
