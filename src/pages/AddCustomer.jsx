import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import API from "../utils/axiosInstance";
import { FaEdit, FaTrash } from "react-icons/fa";

export default function AddCustomer() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });

  const [customers, setCustomers] = useState([]);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  /* ================= SAFE FETCH (NO LOOP) ================= */
  useEffect(() => {
    let isMounted = true; // prevents state update issues

    const fetchCustomers = async () => {
      try {
        setLoading(true);

        const res = await API.get("/customers");

        if (isMounted) {
          setCustomers(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        console.log(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCustomers();

    return () => {
      isMounted = false;
    };
  }, []);

  /* ================= VALIDATION ================= */
  const validate = () => {
    let newErrors = {};

    // Name compulsory
    if (!form.name.trim()) {
      newErrors.name = "Name is required";
    }

    // Phone optional
    // If user enters phone, validate it
    if (form.phone) {
      if (!/^\d+$/.test(form.phone)) {
        newErrors.phone = "Only numbers allowed";
      } else if (form.phone.length > 10) {
        newErrors.phone = "Max 10 digits allowed";
      }
    }

    // Email optional
    // If entered, validate format
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Invalid email format";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };
  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      const payload = {
        ...form,
        email: form.email?.trim() || null,
      };

      if (editId) {
        await API.put(`/customers/${editId}`, payload);
      } else {
        await API.post("/customers", payload);
      }

      setForm({ name: "", phone: "", email: "", address: "" });
      setEditId(null);
      setErrors({});

      // 🔥 SAFE RELOAD (NO LOOP RISK)
      const res = await API.get("/customers");
      setCustomers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      alert("Operation Failed ❌");
    }
  };

  /* ================= EDIT ================= */
  const handleEdit = (c) => {
    setForm({
      name: c.name || "",
      phone: c.phone || "",
      email: c.email || "",
      address: c.address || "",
    });

    setEditId(c._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this customer?")) return;

    try {
      await API.delete(`/customers/${id}`);

      // refresh safely
      const res = await API.get("/customers");
      setCustomers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-100">
      <Navbar />

      <div className="p-6 md:p-10">
        {/* HEADER */}
        <div className="flex justify-between mb-6">
          <h1 className="text-3xl font-bold">
            {editId ? "Edit Customer" : "Add Customer"}
          </h1>

          <button
            onClick={() => navigate("/home")}
            className="bg-gray-800 text-white px-4 py-2 rounded"
          >
            Back
          </button>
        </div>

        {/* FORM */}
        <div className="bg-white p-6 rounded shadow mb-10">
          <form onSubmit={handleSubmit} className="grid gap-4">
            <input
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="p-3 border rounded"
            />
            {errors.name && <p className="text-red-500">{errors.name}</p>}
            <input
              placeholder="Phone (Optional)"
              value={form.phone}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                if (val.length <= 10) {
                  setForm({ ...form, phone: val });
                }
              }}
              className="p-3 border rounded"
            />
            {errors.phone && <p className="text-red-500">{errors.phone}</p>}

            <input
              placeholder="Email (Optional)"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="p-3 border rounded"
            />

            {errors.email && <p className="text-red-500">{errors.email}</p>}

            <textarea
              placeholder="Address (Optional)"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="p-3 border rounded"
            />

            <button className="bg-green-600 text-white p-3 rounded">
              {editId ? "Update" : "Save"}
            </button>
          </form>
        </div>

        {/* HISTORY */}
        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-5">
            {customers.map((c) => (
              <div key={c._id} className="bg-white p-5 shadow rounded">
                <h3 className="font-bold">{c.name}</h3>
                <p>📞 {c.phone}</p>
                <p>✉ {c.email || "No email"}</p>
                <p>📍 {c.address}</p>

                <div className="flex gap-3 mt-3">
                  <button onClick={() => handleEdit(c)}>
                    <FaEdit />
                  </button>

                  <button onClick={() => handleDelete(c._id)}>
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
