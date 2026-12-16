import groupSVG from "../assets/group.svg";
export default function JoinButton({ onClick, text }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center text-sm! sm:text-base! bg-main-100 lg:max-w-85 rounded-lg px-1 sm:px-3 cursor-pointer hover:bg-transparent border-main-100 border-2"
    >
      <img src={groupSVG} alt="group of people icon" />
      {text ? text : "Join campaign"}
    </button>
  );
}
