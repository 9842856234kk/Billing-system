import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import API from "../utils/axiosInstance";
import { FaEdit, FaTrash } from "react-icons/fa";

export default function AddProduct() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    itemCode: "",
    itemName: "",
    unit: "",
    opQty: "",
    purchaseRate: "",
    groupName: "",
    stockType: "VAT",
    stockMaintain: "YES",
    hsCode: "",
    salesRate: "",
  });

  const [products, setProducts] = useState([]);
  const [editId, setEditId] = useState(null);

  /* ================= LOAD PRODUCTS ================= */
  const loadProducts = async () => {
    try {
      const res = await API.get("/products");
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    let isMounted = true;

    API.get("/products")
      .then((res) => {
        if (!isMounted) return;
        setProducts(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => console.log(err));

    return () => {
      isMounted = false;
    };
  }, []);

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // ✅ ADD VALIDATION HERE
    if (!form.itemName.trim()) return alert("Item Name required ❌");
    if (!form.itemCode.trim()) return alert("Item Code required ❌");
    if (!form.salesRate || Number(form.salesRate) <= 0)
      return alert("Sales Rate must be greater than 0 ❌");

    try {
      if (editId) {
        await API.put(`/products/${editId}`, {
          itemCode: form.itemCode,
          itemName: form.itemName,
          unit: form.unit,
          opQty: Number(form.opQty || 0),
          purchaseRate: Number(form.purchaseRate || 0),
          groupName: form.groupName,
          stockType: form.stockType,
          stockMaintain: form.stockMaintain,
          hsCode: form.hsCode,
          salesRate: Number(form.salesRate || 0),
        });

        alert("Product Updated ✅");
      } else {
        await API.post("/products", {
          itemCode: form.itemCode,
          itemName: form.itemName,
          unit: form.unit,
          opQty: Number(form.opQty || 0),
          purchaseRate: Number(form.purchaseRate || 0),
          groupName: form.groupName,
          stockType: form.stockType,
          stockMaintain: form.stockMaintain,
          hsCode: form.hsCode,
          salesRate: Number(form.salesRate || 0),
        });
        alert("Product Added ✅");
      }

      setForm({
        itemCode: "",
        itemName: "",
        unit: "",
        opQty: "",
        purchaseRate: "",
        groupName: "",
        stockType: "VAT",
        stockMaintain: "YES",
        hsCode: "",
        salesRate: "",
      });

      setEditId(null);
      loadProducts();
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      console.log(err);

      alert(err.response?.data?.message || "Operation Failed ❌");
    }
  };

  /* ================= EDIT ================= */
  const handleEdit = (product) => {
    setForm({
      itemCode: product.itemCode || "",
      itemName: product.itemName || "",
      unit: product.unit || "",
      opQty: product.opQty || "",
      purchaseRate: product.purchaseRate || "",
      groupName: product.groupName || "",
      stockType: product.stockType || "VAT",
      stockMaintain: product.stockMaintain || "YES",
      hsCode: product.hsCode || "",
      salesRate: product.salesRate || "",
    });
    setEditId(product.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure to delete this product?")) return;

    try {
      await API.delete(`/products/${id}`);
      alert("Deleted Successfully 🗑");
      loadProducts();
    } catch (err) {
      console.log(err);
      alert("Delete Failed ❌");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-100">
      <Navbar />

      <div className="p-6 md:p-10">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {editId ? "✏️ Edit Product" : "➕ Add Product"}
            </h1>
            <p className="text-gray-500">Manage your inventory system</p>
          </div>

          <button
            onClick={() => navigate("/home")}
            className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
          >
            ⬅ Back Home
          </button>
        </div>

        {/* ================= FORM ================= */}
        <div className="bg-white shadow-xl rounded-2xl p-6 mb-10 border-l-4 border-indigo-500">
          <form onSubmit={handleSubmit} className="grid gap-4">
            {/* ROW 1 */}
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm text-gray-600">Item Code</label>
                <input
                  type="text"
                  value={form.itemCode}
                  onChange={(e) =>
                    setForm({ ...form, itemCode: e.target.value })
                  }
                  className="w-full p-3 border rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Item Name</label>
                <input
                  type="text"
                  value={form.itemName}
                  onChange={(e) =>
                    setForm({ ...form, itemName: e.target.value })
                  }
                  className="w-full p-3 border rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Unit</label>
                <input
                  type="text"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="PCS / BOX / KG"
                />
              </div>
            </div>

            {/* ROW 2 */}
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm text-gray-600">Opening Qty</label>
                <input
                  type="number"
                  value={form.opQty}
                  onChange={(e) => setForm({ ...form, opQty: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Purchase Rate</label>
                <input
                  type="number"
                  value={form.purchaseRate}
                  onChange={(e) =>
                    setForm({ ...form, purchaseRate: e.target.value })
                  }
                  className="w-full p-3 border rounded-lg"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Sales Rate</label>
                <input
                  type="number"
                  value={form.salesRate}
                  onChange={(e) =>
                    setForm({ ...form, salesRate: e.target.value })
                  }
                  className="w-full p-3 border rounded-lg"
                />
              </div>
            </div>

            {/* ROW 3 */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">Group Name</label>
                <input
                  type="text"
                  value={form.groupName}
                  onChange={(e) =>
                    setForm({ ...form, groupName: e.target.value })
                  }
                  className="w-full p-3 border rounded-lg"
                  placeholder="Beverage / Grocery"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">HS Code</label>
                <input
                  type="text"
                  value={form.hsCode}
                  onChange={(e) => setForm({ ...form, hsCode: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                />
              </div>
            </div>

            {/* ROW 4 */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">Stock Type</label>

                <select
                  value={form.stockType}
                  onChange={(e) =>
                    setForm({ ...form, stockType: e.target.value })
                  }
                  className="w-full p-3 border rounded-lg"
                >
                  <option value="VAT">VAT</option>
                  <option value="NON VAT">NON VAT</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-600">Stock Maintain</label>

                <select
                  value={form.stockMaintain}
                  onChange={(e) =>
                    setForm({ ...form, stockMaintain: e.target.value })
                  }
                  className="w-full p-3 border rounded-lg"
                >
                  <option value="YES">YES</option>
                  <option value="NO">NO</option>
                </select>
              </div>
            </div>

            {/* BUTTON */}
            <button className="bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700">
              {editId ? "Update Product" : "Save Product"}
            </button>
          </form>
        </div>

        {/* ================= PRODUCT LIST ================= */}
        <h2 className="text-2xl font-bold mb-4">📦 Product History</h2>

        <div className="grid md:grid-cols-3 gap-5">
          {products.length === 0 ? (
            <p className="text-gray-500">No products found</p>
          ) : (
            products.map((p) => (
              <div
                key={p.id}
                className="bg-white p-5 rounded-2xl shadow hover:shadow-xl transition"
              >
                <h3 className="text-lg font-bold">{p.itemName}</h3>

                <p className="text-sm text-gray-500">Code: {p.itemCode}</p>

                <p className="text-indigo-600 font-semibold">
                  Rs {p.salesRate}
                </p>

                <p className="text-gray-500 text-sm">
                  Stock Qty: <span className="font-semibold">{p.opQty}</span>
                </p>

                <p className="text-gray-500 text-sm">
                  Stock Type:{" "}
                  <span className="font-semibold text-indigo-600">
                    {p.stockType}
                  </span>
                </p>

                <p className="text-gray-500 text-sm">
                  Stock Maintain:{" "}
                  <span
                    className={`font-semibold ${
                      p.stockMaintain === "YES"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {p.stockMaintain}
                  </span>
                </p>
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => handleEdit(p)}
                    className="text-blue-600 flex items-center gap-1"
                  >
                    <FaEdit /> Edit
                  </button>

                  <button
                    onClick={() => handleDelete(p.id)}
                    className="text-red-600 flex items-center gap-1"
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
