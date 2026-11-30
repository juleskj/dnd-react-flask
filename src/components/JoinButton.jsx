import groupSVG from "../assets/group.svg";
export default function JoinButton({ onClick }) {
  return (
    <button onClick={onClick} className="flex items-center bg-main-100 rounded-lg px-3 cursor-pointer hover:bg-transparent border-main-100 border-2">
      <img src={groupSVG} alt="group of people icon" />
      Join campaign
    </button>
  );
}
