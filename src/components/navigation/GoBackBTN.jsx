import { useNavigate, useLocation } from "react-router";

function GoBack({ fallback = "/" }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleGoBack = () => {
    if (location.key !== "default") {
      navigate(-1);
    } else {
      navigate(fallback);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoBack}
      className="mb-4 w-fit bg-transparent border-0 border-b-2 border-current  text-dark-100 cursor-pointer hover:text-main-300 transition-opacity"
    >
      Go Back
    </button>
  );
}

export default GoBack;
