import MainLayout from "../../layouts/MainLayout";
import { useState, useEffect } from "react";
import Breadcrumb from "../../components/navigation/BreadCrumb";
import AddButton from "../../components/AddButton";
import SessionCard from "../../components/SessionCard";
import NextIcon from "../../assets/next-icon.svg";
import GreyNextIcon from "../../assets/deactive-next-icon.svg";
import PrevIcon from "../../assets/prev-icon.svg";
import GreyPrevIcon from "../../assets/deactive-prev-icon.svg";
import useWindowDimensions from "../../utils/useScreenSize";
import { useSearchParams } from "react-router";
import userPermissions from "../../utils/userPermissions";

function SessionsView() {
  const { isDesktop } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessions, setSessions] = useState([]);
  const { isDM, loading } = userPermissions();
  const [searchParams] = useSearchParams();
  const currentDate = Date.now();

  const campaign_pk = searchParams.get("campaign_id");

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
  }, [campaign_pk]);

  const visibleCards = !isDesktop ? 2 : 4;
  const maxIndex = Math.max(0, sessions.length - visibleCards);

  function prevSlide() {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }
  function nextSlide() {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  }

  return (
    <MainLayout headerTitle="Sessions" color="purple">
      <Breadcrumb />
      {!loading && isDM && (
        <div className="flex justify-center" to="new-session">
          <AddButton btnText="plan new session" link to={`new-session?campaign_id=${campaign_pk}`} />
        </div>
      )}
      <div className="justify-end mb-4 hidden sm:flex sm:mt-4 xl:mt-0">
        <div className="flex gap-2">
          <img src={currentIndex === 0 ? GreyPrevIcon : PrevIcon} alt="back arrow" className="cursor-pointer" onClick={prevSlide} />
          <img src={currentIndex === maxIndex ? GreyNextIcon : NextIcon} alt="forward arrow" className="cursor-pointer" onClick={nextSlide} />
        </div>
      </div>
      <div className="overflow-hidden p-3">
        <div
          className="grid sm:grid-flow-col w-full  sm:auto-cols-[calc((100%-3rem)/2)] md:auto-cols-[calc((100%-3rem)/3)] lg:auto-cols-[calc((100%-3rem)/4)] gap-4 transition-transform duration-300 ease-in-out"
          style={{
            transform: `translateX(calc(-${currentIndex * 25}% - ${currentIndex * 0.25}rem))`,
          }}
        >
          {sessions.map((session, index) => (
            <SessionCard
              key={session.session_pk}
              date={new Date(session.session_date).toLocaleString("da-DK", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
              isUpcoming={new Date(session.session_date).getTime() > currentDate}
              sessionNote={session.session_description.slice(0, 220) + (session.session_description.length > 220 ? "..." : "")}
              sessionName={session.session_name}
              sessionNumber={sessions.length - index}
              slug={`${session.session_name}?campaign_id=${campaign_pk}&session_id=${session.session_pk}`}
            />
          ))}
        </div>
      </div>
    </MainLayout>
  );
}

export default SessionsView;
