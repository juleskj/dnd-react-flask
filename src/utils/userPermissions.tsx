import { useState, useEffect } from "react";

export default function userPermissions() {
  const [isDM, setIsDM] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getPermissions() {
      try {
        const response = await fetch("/api/get-user", {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Could not fetch user permissions");
        }

        const data = await response.json();
        setIsDM([2, 3].includes(Number(data.user.user_role)));
      } catch (error) {
        console.error("Error fetching permissions:", error);
      } finally {
        setLoading(false);
      }
    }

    getPermissions();
  }, []);

  return { isDM, loading };
}
