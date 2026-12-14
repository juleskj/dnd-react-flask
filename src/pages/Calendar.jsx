import MainLayout from "../layouts/MainLayout";
import FullCalendar from "@fullcalendar/react";
import themePlugin from "@fullcalendar/react/themes/monarch";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/monarch/theme.css";
import "@fullcalendar/react/themes/monarch/palettes/purple.css";
import ScheduleBackground from "../assets/schedule-bg.svg";
import PlusSign from "../assets/plus-solid-full.svg";
import { Link } from "react-router";
import { useState, useEffect } from "react";
import useWindowDimensions from "../utils/useScreenSize";

function Calendar() {
  const [sessions, setSessions] = useState([]);
  const { isMobile } = useWindowDimensions();
  const now = new Date();

  useEffect(() => {
    async function getSessions() {
      try {
        const response = await fetch(`/api/get-user-sessions`, { credentials: "include" });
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
  }, []);

  const previousSessions = sessions
    .filter((session) => new Date(session.session_date) < now)
    .sort((a, b) => new Date(b.session_date) - new Date(a.session_date))
    .slice(0, isMobile ? 3 : 5);

  const upcomingSessions = sessions
    .filter((session) => new Date(session.session_date) >= now)
    .sort((a, b) => new Date(a.session_date) - new Date(b.session_date))
    .slice(0, isMobile ? 3 : 5);

  return (
    <MainLayout headerTitle="Calendar" color="purple">
      <section className="grid md:grid-cols-2 gap-20 items-start">
        <div className="mt-10">
          <FullCalendar
            plugins={[themePlugin, dayGridPlugin]}
            initialView="dayGridMonth"
            eventTimeFormat={{
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            }}
            events={sessions.map((session) => ({
              start: new Date(session.session_date).toISOString(),
            }))}
          />
          <Link to="/campaigns" className="bg-accent-100 flex w-full sm:w-48 p-2 mt-3 justify-center text-accent-300">
            <p className="font-heading! text-md!">link to campaign</p>
            <img className="w-5" src={PlusSign} alt="plus sign" />
          </Link>
        </div>
        <div className="h-200">
          <h2 className="text-center text-3xl! text-accent-300">Sessions</h2>
          <div className="relative w-full aspect-[509/575]">
            <img className="absolute inset-0 w-full h-full" src={ScheduleBackground} alt="Purple background" />
            <div className="relative grid grid-cols-2 text-center text-light-100 pt-10 sm:pt-20 md:pt-10 lg:pt-20 px-5">
              <div className="grid content-start gap-3 lg:gap-5 border-r">
                <h3 className="font-heading text-2xl!">Previous</h3>
                {previousSessions.map((session) => (
                  <div>
                    <p>
                      {new Date(session.session_date).toLocaleString("da-DK", {
                        day: "2-digit",
                        month: "long",
                      })}
                    </p>
                    <Link className="font-semibold" to={`${session.session_name}?session_id=${session.session_pk}`} key={session.session_pk}>
                      {session.session_name}
                    </Link>
                  </div>
                ))}
              </div>
              <div className="grid content-start gap-3 md:gap-5 border-l">
                <h3 className="font-heading text-2xl!">Upcoming</h3>
                {upcomingSessions.map((session) => (
                  <div>
                    <p>
                      {new Date(session.session_date).toLocaleString("da-DK", {
                        day: "2-digit",
                        month: "long",
                      })}
                    </p>
                    <Link className="font-semibold" to={`${session.session_name}?session_id=${session.session_pk}`} key={session.session_pk}>
                      {session.session_name}
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

export default Calendar;
