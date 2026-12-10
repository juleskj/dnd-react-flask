export default function Button({
  buttonText,
  buttonType = "submit",
  center = true,
  color = "teal",
  form = "rounded",
  ...props
}) {
  const colors = {
    teal: "bg-main-100 text-dark-100 hover:bg-main-300 hover:text-light-100 ",
    whiteTeal:
      "bg-light-100 text-dark-100 border-2 border-main-100 hover:border-main-300 hover:bg-main-300 hover:text-light-100",
    red: "bg-red-400 text-dark-100 hover:bg-red-800 hover:text-light-100",
    whiteRed:
      "bg-light-100 text-dark-100 hover:bg-red-100 border-2 border-red-400 hover:bg-red-400",
    purple:
      "bg-accent-100 text-dark-100 hover:bg-accent-300 hover:text-light-100",
    green: "bg-green-500 text-white hover:bg-green-600",
  };

  const forms = {
    rounded: "rounded-3xl",
    square: "rounded-[10px]",
  };
  return (
    <button
      type={buttonType}
      className={`w-52 ${colors[color]} h-10 ${forms[form]} ${center && "m-auto"}  cursor-pointer`}
      {...props}
    >
      {buttonText}
    </button>
  );
}
