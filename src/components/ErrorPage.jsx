import { useNavigate } from "react-router";
import errorImage from "../assets/error-image.svg";

function ErrorPage({ message = "Something went wrong!" }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen min-w-screen flex flex-col items-center justify-center bg-red-400  text-center">
      <img
        src={errorImage}
        alt="Error illustration"
        className="w-50 bg-white rounded-full aspect-square  object-fit "
      />

      <h1 className="text-5xl! font-bold text-light-100 m-5!">
        I sense you have an error!
      </h1>

      <p className="text-light-100 text-2xl! ">{message}</p>

      <button
        onClick={() => navigate("/")}
        className="mt-4 px-6 py-3 bg-red-700 text-light-100 rounded-lg hover:bg-red-800 transition-colors"
      >
        Back to front page
      </button>
    </div>
  );
}

export default ErrorPage;
