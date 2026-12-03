import SessionCard from "./SessionCard";
import { Link, useSearchParams } from "react-router";
import PurpleArrow from "../assets/purple-arrow.svg";
import { useParams } from "react-router";

export default function SessionsOverview({ isResponsive, sessions }) {
  const { slug, campaignSlug } = useParams();
  const currentCampaignSlug = campaignSlug ?? slug;
  const currentDate = Date.now();
  const [searchParams] = useSearchParams();

  const campaign_pk = searchParams.get("campaign_id");

  return (
    <div className={`grid gap-4 grid-cols-1 ${isResponsive && "md:grid-cols-2 lg:grid-cols-3"}`}>
      {sessions.map((session, index) => (
        <SessionCard
          key={session.session_pk}
          sessionName={session.session_name}
          sessionNumber={sessions.length - index}
          slug={`/campaigns/${currentCampaignSlug}/sessions/${session.session_name}?campaign_id=${campaign_pk}&session_id=${session.session_pk}`}
          isUpcoming={new Date(session.session_date).getTime() > currentDate}
          variant="small"
        />
      ))}
      <Link
        className={`flex justify-end items-center gap-2 pt-3 ${isResponsive && "md:col-span-2 lg:col-span-3"}`}
        to={`/campaigns/${currentCampaignSlug}/sessions?campaign_id=${campaign_pk}`}
      >
        <p className="text-sm! text-accent-400">see all sessions</p>
        <img src={PurpleArrow} alt="arrow icon" className="w-4" />
      </Link>
    </div>
  );
}
