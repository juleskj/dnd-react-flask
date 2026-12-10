import { useState } from "react";
import AddButton from "../../components/AddButton";

function CharacterInCampaign({
  character,
  campaigns = [],
  characterCampaigns = [],
  onChange,
  onRemove,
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
      <AddButton
        css="col-span-2 lg:min-w-full"
        btnText="Add character to campaign"
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        icon={open ? "xmark" : "add"}
      />

      {/* Campaigns this character already belongs to */}
      <div className="flex flex-col gap-2">
        {characterCampaigns.map((campaign) => (
          <div
            key={campaign.campaign_pk}
            className="rounded-lg border border-main-300 p-3 text-dark-100 flex flex-row justify-between items-center"
          >
            {campaign.campaign_name}
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(campaign.campaign_pk)}
                aria-label={`Remove character from ${campaign.campaign_name}`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 640 640"
                  className="w-5 h-5 ml-8 cursor-pointer"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M183.1 137.4C170.6 124.9 150.3 124.9 137.8 137.4C125.3 149.9 125.3 170.2 137.8 182.7L275.2 320L137.9 457.4C125.4 469.9 125.4 490.2 137.9 502.7C150.4 515.2 170.7 515.2 183.2 502.7L320.5 365.3L457.9 502.6C470.4 515.1 490.7 515.1 503.2 502.6C515.7 490.1 515.7 469.8 503.2 457.3L365.8 320L503.1 182.6C515.6 170.1 515.6 149.8 503.1 137.3C490.6 124.8 470.3 124.8 457.8 137.3L320.5 274.7L183.1 137.4z"
                  />
                </svg>
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Campaigns available to the user */}
      {open && (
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
