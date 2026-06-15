import { Routes, Route, Navigate } from "react-router-dom";

/* ================= PAGES ================= */
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import AddProduct from "./pages/AddProduct";
import AddCustomer from "./pages/AddCustomer";
import CreateBill from "./pages/CreateBill";

/* ================= PRIVATE ROUTE ================= */
function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");

  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <Routes>
      {/* ================= AUTH ================= */}
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ================= PROTECTED DASHBOARD ================= */}
      <Route
        path="/home"
        element={
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        }
      />

      {/* ================= CRUD PAGES ================= */}
      <Route
        path="/add-product"
        element={
          <PrivateRoute>
            <AddProduct />
          </PrivateRoute>
        }
      />

      <Route
        path="/add-customer"
        element={
          <PrivateRoute>
            <AddCustomer />
          </PrivateRoute>
        }
      />

      <Route
        path="/create-bill"
        element={
          <PrivateRoute>
            <CreateBill />
          </PrivateRoute>
        }
      />

      {/* ================= FALLBACK ================= */}
      <Route path="*" element={<Navigate to="/home" />} />
    </Routes>
  );
}
