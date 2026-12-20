import ListLink from "../components/wiki/ListLink";
import scryWizard from "../assets/scry-wizard.svg";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router";
import useFetch from "../utils/useFetch";
import toSlug from "../utils/ToSlug";

function Home() {
  const { data: homeData, loading, error } = useFetch("/api/front-page");
  console.log(homeData);
  return (
    <MainLayout css="">
      {loading && <p>Loading...</p>}

      {error && <p>Something went wrong.</p>}
      <section className=" -mx-4 lg:-mx-32 ">
        <div className="h-24 bg-main-300 md:h-30" />

        <div className="  flex flex-col items-center gap-3 bg-dark-100 px-4 pb-6 md:flex-row-reverse md:justify-start md:gap-8 md:pb-4">
          <img
            src={scryWizard}
            alt=""
            className="relative -mt-20 size-40 shrink-0 rounded-full bg-light-100 object-cover md:-mt-27 md:size-50"
          />
          <h1 className="text-center text-3xl text-light-100 md:text-4xl">
            Welcome adventure
          </h1>
        </div>
      </section>

      <section className="flex flex-col lg:items-center pt-16">
        <h2 className="text-center text-7xl!">Content</h2>
        <span className="bg-main-300 w-0.5 h-20 lg:h-30 rounded-[10px] my-2 mx-auto"></span>
        <div className="lg:w-[70%] grid">
          <article className="border-t-2 border-main-300 py-3">
            <Link
              className="grid grid-cols-[65%_35%] items-center lg:w-[65%] group"
              to="/campaigns"
            >
              <h3>Campaigns</h3>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 640 640"
                className="w-8 ml-8 transition-transform duration-200 ease-in-out group-hover:translate-x-3"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M598.6 342.6C611.1 330.1 611.1 309.8 598.6 297.3L470.6 169.3C458.1 156.8 437.8 156.8 425.3 169.3C412.8 181.8 412.8 202.1 425.3 214.6L498.7 288L64 288C46.3 288 32 302.3 32 320C32 337.7 46.3 352 64 352L498.7 352L425.3 425.4C412.8 437.9 412.8 458.2 425.3 470.7C437.8 483.2 458.1 483.2 470.6 470.7L598.6 342.7z"
                />
              </svg>
            </Link>

            <ul className="*:py-2 *:pl-10 lg:w-[45%]">
              {homeData?.campaigns?.length > 0 &&
                homeData.campaigns.map((campaign) => (
                  <ListLink
                    key={campaign.campaign_pk}
                    to={`/campaigns/${campaign.campaign_name}?campaign_id=${campaign.campaign_pk}`}
                    name={campaign.campaign_name}
                  ></ListLink>
                ))}
            </ul>
          </article>
          <article className="border-t-2 border-main-300 grid py-3">
            <Link
              className="grid grid-cols-[65%_35%] lg:w-[65%] group"
              to="/character"
            >
              <h3>Character sheets</h3>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 640 640"
                className="w-8 ml-8 transition-transform duration-200 ease-in-out group-hover:translate-x-3"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M598.6 342.6C611.1 330.1 611.1 309.8 598.6 297.3L470.6 169.3C458.1 156.8 437.8 156.8 425.3 169.3C412.8 181.8 412.8 202.1 425.3 214.6L498.7 288L64 288C46.3 288 32 302.3 32 320C32 337.7 46.3 352 64 352L498.7 352L425.3 425.4C412.8 437.9 412.8 458.2 425.3 470.7C437.8 483.2 458.1 483.2 470.6 470.7L598.6 342.7z"
                />
              </svg>
            </Link>

            <ul className="*:py-2 *:pl-10 lg:w-[45%]">
              {homeData?.characters?.length > 0 &&
                homeData.characters.map((character) => (
                  <ListLink
                    key={character.character_pk}
                    to={`/character/${toSlug(character.character_pk)}`}
                    name={character.character_name}
                  ></ListLink>
                ))}
            </ul>
          </article>
          <article className="border-t-2 border-main-300 py-3">
            <Link
              className="grid grid-cols-[65%_35%] lg:w-[65%] group"
              to="/calendar"
            >
              <h3>Calendar</h3>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 640 640"
                className="w-8 ml-8 transition-transform duration-200 ease-in-out group-hover:translate-x-3"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M598.6 342.6C611.1 330.1 611.1 309.8 598.6 297.3L470.6 169.3C458.1 156.8 437.8 156.8 425.3 169.3C412.8 181.8 412.8 202.1 425.3 214.6L498.7 288L64 288C46.3 288 32 302.3 32 320C32 337.7 46.3 352 64 352L498.7 352L425.3 425.4C412.8 437.9 412.8 458.2 425.3 470.7C437.8 483.2 458.1 483.2 470.6 470.7L598.6 342.7z"
                />
              </svg>
            </Link>
          </article>
          <article className="border-t-2 border-main-300 py-3">
            <Link
              className="grid grid-cols-[65%_35%] lg:w-[65%] group"
              to="/wiki"
            >
              <h3>Wiki</h3>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 640 640"
                className="w-8 ml-8 transition-transform duration-200 ease-in-out group-hover:translate-x-3"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M598.6 342.6C611.1 330.1 611.1 309.8 598.6 297.3L470.6 169.3C458.1 156.8 437.8 156.8 425.3 169.3C412.8 181.8 412.8 202.1 425.3 214.6L498.7 288L64 288C46.3 288 32 302.3 32 320C32 337.7 46.3 352 64 352L498.7 352L425.3 425.4C412.8 437.9 412.8 458.2 425.3 470.7C437.8 483.2 458.1 483.2 470.6 470.7L598.6 342.7z"
                />
              </svg>
            </Link>
            <ul className="*:py-2 *:pl-10 lg:w-[45%]">
              {homeData?.wikis?.length > 0 &&
                homeData.wikis.map((wiki) => (
                  <ListLink
                    key={wiki.wiki_pk}
                    to={`/wiki/${toSlug(wiki.wiki_name)}`}
                    name={wiki.wiki_name}
                  ></ListLink>
                ))}
            </ul>
          </article>
        </div>
      </section>
    </MainLayout>
  );
}

export default Home;
