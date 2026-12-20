interface CustomButtonProps {
  className?: string;
  label: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick: () => void;
}

const CustomButton: React.FC<CustomButtonProps> = ({
  label,
  className = "",
  onClick, type = "button", disabled,
}) => {
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      className={`w-full py-4 bg-rose-600 hover:bg-rose-700 text-white text-center rounded-xl transition cursor-pointer ${className}`}>
      {label}
    </button>
  );
};
export default CustomButton;
