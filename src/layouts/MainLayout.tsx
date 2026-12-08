import type { ReactNode } from "react";
import NavigationWrapper from "../components/navigation/NavigationWrapper.jsx";
import Footer from "../components/Footer";
import { useEffect } from "react";
import { useNavigate } from "react-router";

function MainLayout({ children, headerTitle, color = "purple", css }: { children: ReactNode; headerTitle?: string; color?: "purple" | "teal"; css?: string }) {
  const colors = {
    purple: "bg-accent-100 text-accent-300!",
    teal: "bg-main-300",
  };

  const navigate = useNavigate();

  useEffect(() => {
    async function isLoggedIn() {
      try {
        const response = await fetch("/api/get-user", {
          credentials: "include",
        });

        if (!response.ok) {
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
    <>
      <NavigationWrapper></NavigationWrapper>

      <main id="main-content" className="my-8">
        {headerTitle && <h1 className={` ${colors[color]} w-full  text-center text-light-100 p-4 first-letter:capitalize`}>{headerTitle}</h1>}
        <section className={`${css} h-[100wh] my-4 mx-4 lg:mx-32 lg:my-8 `}>{children}</section>
      </main>
      <Footer></Footer>
    </>
  );
}

export default MainLayout;
