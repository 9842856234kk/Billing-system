import { useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const linkClass = (path) =>
    `relative cursor-pointer transition duration-300 hover:text-gray-200
    after:content-[''] after:absolute after:left-0 after:-bottom-1
    after:h-[2px] after:bg-white after:transition-all after:duration-300
    ${
      location.pathname === path
        ? "after:w-full text-white"
        : "after:w-0 hover:after:w-full"
    }`;

  return (
    <nav className="bg-linear-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        {/* LOGO */}
        <h1
          onClick={() => navigate("/home")}
          className="text-2xl font-extrabold cursor-pointer hover:scale-105 transition"
        >
          💰 Billing System Org.
        </h1>

        {/* MENU */}
        <div className="hidden md:flex items-center gap-8 font-medium">
          <span
            onClick={() => navigate("/home")}
            className={linkClass("/home")}
          >
            Home
          </span>

          <span
            onClick={() => navigate("/add-product")}
            className={linkClass("/add-product")}
          >
            Products
          </span>

          <span
            onClick={() => navigate("/add-customer")}
            className={linkClass("/add-customer")}
          >
            Customers
          </span>

          <span
            onClick={() => navigate("/create-bill")}
            className={linkClass("/create-bill")}
          >
            Billing
          </span>

          <button
            onClick={logout}
            className="cursor-pointer bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg shadow-md transition"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
