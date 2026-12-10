import { useState } from "react";
import AddButton from "../../components/AddButton";

function CharacterInCampaign({
  character,
  campaigns = [],
  characterCampaigns = [],
  onChange,
  editing = true,
}) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(null);

  async function addToCampaign(campaign) {
    const alreadyAdded = characterCampaigns.some(
      (item) => item.campaign_pk === campaign.campaign_pk,
    );

    if (alreadyAdded || adding) return;

    setAdding(campaign.campaign_pk);

    try {
      const response = await fetch("/api/charcter-in-campaign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          campaign_fk: campaign.campaign_pk,
          character_fk: character.character_pk,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not add character");
      }

      onChange([...characterCampaigns, campaign]);
    } catch (error) {
      console.error("Error adding character to campaign:", error);
    } finally {
      setAdding(null);
    }
  }

  return (
    <div className="flex flex-col gap-4  lg:max-w-[50%]">
      {editing && (
        <AddButton
          css="col-span-2 lg:min-w-full"
          btnText="Add character to campaign"
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          icon={open ? "xmark" : "add"}
        />
      )}

      {/* Campaigns this character already belongs to */}
      <div className="flex flex-col gap-2">
        {characterCampaigns.map((campaign) => (
          <div
            key={campaign.campaign_pk}
            className="rounded-lg border border-main-300 p-3"
          >
            {campaign.campaign_name}
          </div>
        ))}
      </div>

      {/* Campaigns available to the user */}
      {open && editing && (
        <div className="rounded-[10px] border-2 border-main-300 p-2">
          {campaigns.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {campaigns.map((campaign) => {
                const alreadyAdded = characterCampaigns.some(
                  (item) => item.campaign_pk === campaign.campaign_pk,
                );

                return (
                  <li key={campaign.campaign_pk}>
                    <button
                      type="button"
                      onClick={() => addToCampaign(campaign)}
                      disabled={alreadyAdded || adding !== null}
                      className="w-full py-2 text-left disabled:opacity-40"
                    >
                      {campaign.campaign_name}

                      {alreadyAdded
                        ? " (already added)"
                        : adding === campaign.campaign_pk
                          ? " (adding...)"
                          : ""}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p>You are not part of any campaigns yet.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default CharacterInCampaign;
