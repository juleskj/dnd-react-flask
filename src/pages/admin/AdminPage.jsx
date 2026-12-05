import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
function AdminPage() {
  const navigate = useNavigate();

  const [userData, setUserData] = useState([]);
  const [isEditRoleOpen, setIsEditRoleOpen] = useState("");

  useEffect(() => {
    async function getUsers() {
      try {
        const response = await fetch("/api/get-users", {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Could not fetch users");
        }

        const data = await response.json();
        setUserData(data.users);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    }
    getUsers();
  }, []);

  async function setRole(userId, changes, role_pk) {
    try {
      const response = await fetch(`/api/update-user-role/${userId}/${role_pk}`, { method: "POST", credentials: "include" });
      if (!response.ok) {
        throw new Error("Could not update user role");
      }
      setUserData((prevUsers) => prevUsers.map((user) => (user.user_pk === userId ? { ...user, ...changes } : user)));
    } catch (error) {
      console.error("Error setting role for user:", error);
    }
  }

  async function toggleBlockUser(userId, blockedAt) {
    try {
      const isBlocked = Number(blockedAt) !== 0;
      const endpoint = isBlocked ? `/api/unblock-user/${userId}` : `/api/block-user/${userId}`;

      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Could not update user status");
      }

      setUserData((prevUsers) =>
        prevUsers.map((user) =>
          user.user_pk === userId
            ? {
                ...user,
                user_blocked_at: isBlocked ? 0 : Math.floor(Date.now() / 1000),
              }
            : user,
        ),
      );
    } catch (error) {
      console.error("Error blocking/unblocking user:", error);
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      navigate("/admin/login");
    } catch (error) {
      console.error("Could not log out:", error);
    }
  }

  useEffect(() => {
    async function isLoggedIn() {
      try {
        const response = await fetch("/api/get-user", {
          credentials: "include",
        });

        if (!response.ok) {
          navigate("/login");
          return;
        }

        const data = await response.json();

        if (Number(data.user.user_role) !== 2) {
          navigate("/login");
        }
      } catch (error) {
        console.error("Could not check login status:", error);
        navigate("/login");
      }
    }

    isLoggedIn();
  }, []);

  return (
    <main>
      <header className="bg-main-200 lg:sticky  flex items-center justify-end px-4 lg:px-16 py-4   lg:w-full   lg:top-0  lg:left-0  lg:z-10 ">
        <button onClick={handleLogout} className="bg-main-300 text-light-100 px-5 py-1 rounded-2xl hover:bg-light-100 border border-main-300 hover:text-main-300 cursor-pointer">
          Log out
        </button>
      </header>
      <main className="my-10 mx-2">
        <h1 className="text-center">Users</h1>
        <div className="mx-auto w-full md:w-3/4 lg:w-1/2 rounded-xl overflow-hidden border border-main-2000">
          <table className="w-full table-fixed border-collapse">
            <colgroup>
              <col className="w-[50%] md:w-[60%]" />
              <col className="w-[25%] md:w-[20%]" />
              <col className="w-[25%] md:w-[20%]" />
            </colgroup>
            <thead className="bg-main-200 text-main-400 text-left">
              <tr>
                <th className="px-3 md:px-4 py-2">User email</th>
                <th className="px-2 md:px-4 py-2">Role</th>
                <th className="px-2 md:px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {userData.map((user) => (
                <tr key={user.user_pk} className={`${Number(user.user_blocked_at) !== 0 ? "bg-light-200" : "bg-light-100"}`}>
                  <td className="px-3 md:px-4 py-3 text-xs! md:text-base! break-all align-top">{user.user_email}</td>
                  <td className="px-2 md:px-4 py-3 align-top">
                    <button className="cursor-pointer text-left text-xs! md:text-base!" onClick={() => setIsEditRoleOpen(user.user_pk)}>
                      {user.role_name}
                    </button>
                    {isEditRoleOpen === user.user_pk && (
                      <div className="mt-2 box-border w-full min-w-0 rounded-lg border-2 bg-light-100 p-2 shadow-lg">
                        <div className="flex justify-end ">
                          <button className="cursor-pointer" type="button" onClick={() => setIsEditRoleOpen(false)} aria-label="Close menu">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" className="w-5 h-5 text-dark-100" aria-hidden="true">
                              <path
                                fill="currentColor"
                                d="M183.1 137.4C170.6 124.9 150.3 124.9 137.8 137.4C125.3 149.9 125.3 170.2 137.8 182.7L275.2 320L137.9 457.4C125.4 469.9 125.4 490.2 137.9 502.7C150.4 515.2 170.7 515.2 183.2 502.7L320.5 365.3L457.9 502.6C470.4 515.1 490.7 515.1 503.2 502.6C515.7 490.1 515.7 469.8 503.2 457.3L365.8 320L503.1 182.6C515.6 170.1 515.6 149.8 503.1 137.3C490.6 124.8 470.3 124.8 457.8 137.3L320.5 274.7L183.1 137.4z"
                              />
                            </svg>
                          </button>
                        </div>

                        <ul className="flex flex-col gap-2 ">
                          <li>
                            <button
                              className="cursor-pointer underline text-left text-sm! md:text-base!"
                              type="button"
                              onClick={() => {
                                setRole(user.user_pk, { role_name: "Normal user" }, 1);
                                setIsEditRoleOpen("");
                              }}
                            >
                              Normal user
                            </button>
                          </li>

                          <li>
                            <button
                              className="cursor-pointer underline text-sm! md:text-base!"
                              type="button"
                              onClick={() => {
                                setRole(user.user_pk, { role_name: "DM" }, 3);
                                setIsEditRoleOpen("");
                              }}
                            >
                              DM
                            </button>
                          </li>

                          <li>
                            <button
                              className="cursor-pointer underline text-sm! md:text-base!"
                              type="button"
                              onClick={() => {
                                setRole(user.user_pk, { role_name: "Admin" }, 2);
                                setIsEditRoleOpen("");
                              }}
                            >
                              Admin
                            </button>
                          </li>
                        </ul>
                      </div>
                    )}
                  </td>
                  <td className="px-2 md:px-4 py-3 whitespace-nowrap align-top">
                    <button className="cursor-pointer text-xs! md:text-base!" onClick={() => toggleBlockUser(user.user_pk, user.user_blocked_at)}>
                      {Number(user.user_blocked_at) !== 0 ? "Unblock" : "Block"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </main>
  );
}
export default AdminPage;
