import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import API from "../utils/axiosInstance";

export default function Home() {
  const navigate = useNavigate();

  const [products, setProducts] = useState(0);
  const [customers, setCustomers] = useState(0);
  const [bills, setBills] = useState(0);
  useEffect(() => {
    const loadData = async () => {
      try {
        const [p, c, b] = await Promise.all([
          API.get("/products"),
          API.get("/customers"),
          API.get("/bills"),
        ]);

        // PRODUCTS
        setProducts(
          Array.isArray(p.data?.products)
            ? p.data.products.length
            : Array.isArray(p.data)
              ? p.data.length
              : 0,
        );

        // CUSTOMERS
        setCustomers(
          Array.isArray(c.data?.customers)
            ? c.data.customers.length
            : Array.isArray(c.data)
              ? c.data.length
              : 0,
        );

        // BILLS
        const billsData =
          b.data?.data || b.data?.bills || b.data?.result || b.data || [];

        setBills(Array.isArray(billsData) ? billsData.length : 0);
      } catch (err) {
        console.log("Bills Response:", err);
      }
    };

    loadData();
  }, []);
  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-50 via-white to-purple-100">
      {/* NAVBAR */}
      <Navbar />

      <div className="p-6 md:p-10">
        {/* HEADER */}
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold text-gray-800">
            Dashboard 🚀
          </h1>
          <p className="text-gray-500 mt-2 text-lg">
            Manage your billing system efficiently & smartly
          </p>
        </div>

        {/* STATS CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* PRODUCTS */}
          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-2xl hover:scale-105 transition duration-300 cursor-pointer">
            <p className="text-indigo-600 font-semibold">PRODUCTS</p>
            <h2 className="text-5xl font-bold mt-2 text-gray-800">
              {products}
            </h2>
            <p className="text-gray-500 mt-1">Total inventory items</p>
          </div>

          {/* CUSTOMERS */}
          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-2xl hover:scale-105 transition duration-300 cursor-pointer">
            <p className="text-green-600 font-semibold">CUSTOMERS</p>
            <h2 className="text-5xl font-bold mt-2 text-gray-800">
              {customers}
            </h2>
            <p className="text-gray-500 mt-1">Registered users</p>
          </div>

          {/* BILLS */}
          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-2xl hover:scale-105 transition duration-300 cursor-pointer">
            <p className="text-red-500 font-semibold">BILLS</p>
            <h2 className="text-5xl font-bold mt-2 text-gray-800">{bills}</h2>
            <p className="text-gray-500 mt-1">Generated invoices</p>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Quick Actions ⚡
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* ADD PRODUCT */}
            <button
              onClick={() => navigate("/add-product")}
              className="bg-indigo-600 text-white p-6 rounded-2xl shadow-lg 
              hover:scale-105 hover:shadow-2xl transition duration-300 cursor-pointer"
            >
              ➕ Add Product
            </button>

            {/* ADD CUSTOMER */}
            <button
              onClick={() => navigate("/add-customer")}
              className="bg-green-600 text-white p-6 rounded-2xl shadow-lg 
              hover:scale-105 hover:shadow-2xl transition duration-300 cursor-pointer"
            >
              👤 Add Customer
            </button>

            {/* CREATE BILL */}
            <button
              onClick={() => navigate("/create-bill")}
              className="bg-red-500 text-white p-6 rounded-2xl shadow-lg 
              hover:scale-105 hover:shadow-2xl transition duration-300 cursor-pointer"
            >
              🧾 Create Bill
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
