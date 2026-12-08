import { Link } from "react-router";
import { useNavigate } from "react-router";

export default function DesktopNav({ scrollDirection }) {
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      navigate("/login");
    } catch (error) {
      console.error("Could not log out:", error);
    }
  }
  return (
    <div className="flex flex-row items-center gap-8">
      <ul className={` scroll-${scrollDirection}    *:first-letter:capitalize hidden lg:flex justify-end gap-8`}>
        <li>
          <Link className="font-medium hover:text-main-300 hover:underline-offset-8 hover:underline hover:decoration-current" to="/campaigns">
            campaigns
          </Link>
        </li>

        <li>
          <Link className="font-medium hover:text-main-300 hover:underline-offset-8 hover:underline hover:decoration-current" to="/calendar">
            calendar
          </Link>
        </li>
        <li>
          <Link className="font-medium hover:text-main-300 hover:underline-offset-8 hover:underline hover:decoration-current" to="/character">
            character
          </Link>
        </li>
        <li>
          <Link className="font-medium hover:text-main-300 hover:underline-offset-8 hover:underline hover:decoration-current" to="/wiki">
            wiki
          </Link>
        </li>
        <li>
          <button onClick={handleLogout} className="bg-main-300 text-light-100 px-3 rounded-2xl hover:bg-light-100 border border-main-300 hover:text-main-300 cursor-pointer">
            Log out
          </button>
        </li>
      </ul>
    </div>
  );
}
