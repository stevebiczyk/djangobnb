"use client";

interface MenuLinkProps {
  label: string;
  onClick: () => void;
}

const MenuLink: React.FC<MenuLinkProps> = ({ label, onClick }) => {
  return (
    <button type="button"
      onClick={onClick}
      className="text-left px-5 py-4 cursor-pointer hover:bg-gray-100 transition"
    >
      {label}
    </button>
  );
};
export default MenuLink;
