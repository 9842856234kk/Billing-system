/* eslint-disable no-unused-vars */
/* eslint-disable no-undef */

import { useEffect, useState, useRef } from "react";
import Navbar from "../components/Navbar";
import API from "../utils/axiosInstance";

export default function Billing() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [bills, setBills] = useState([]);

  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [qty, setQty] = useState(1);
  const [rate, setRate] = useState(0);
  const [vat, setVat] = useState(13);
  const [discount, setDiscount] = useState(0);

  const [selectedProduct, setSelectedProduct] = useState("");

  const [vatEnabled, setVatEnabled] = useState(true);

  const [cart, setCart] = useState([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [editBillId, setEditBillId] = useState("");

  /* ================= REFS ================= */
  const rateRef = useRef(null);
  const selectedProductRef = useRef(null);
  const customerRef = useRef(null);
  const productRef = useRef(null);
  const qtyRef = useRef(null);
  const vatRef = useRef(null);
  const discountRef = useRef(null);
  const addBtnRef = useRef(null);
  const safeNumber = (val) => {
    const num = Number(val);
    return Number.isFinite(num) ? num : 0;
  };

  const itemRefs = useRef([]);
  const invoiceCustomer = customers.find((c) => {
    const customerId = c.CustomerID || c.customerId || c.id || c._id;

    return String(customerId) === String(selectedCustomer);
  });
  console.log("Customers:", customers);
  console.log("Selected Customer:", selectedCustomer);
  console.log("Invoice Customer:", invoiceCustomer);

  const parseItems = (items) => {
    try {
      if (!items) return [];

      // case 1: stringified JSON
      if (typeof items === "string") {
        return JSON.parse(items);
      }

      // case 2: already array
      if (Array.isArray(items)) {
        return items;
      }

      // fallback
      return [];
    } catch (e) {
      return [];
    }
  };

  /* ================= LOAD ================= */

  useEffect(() => {
    const load = async () => {
      try {
        const [c, p, b] = await Promise.all([
          API.get("/customers"),
          API.get("/products"),
          API.get("/bills"),
        ]);

        setCustomers(c.data || []);
        setProducts(p.data || []);
        const billsData = b.data?.data || b.data || [];
        setBills(Array.isArray(billsData) ? billsData : []);
      } catch (error) {
        console.log(error);
      }
    };

    load();
  }, []);

  /* ================= FILTER PRODUCTS ================= */

  const filteredProducts =
    (productSearch || "").trim() === ""
      ? products
      : products.filter((p) =>
          (p.itemName || "")
            .toLowerCase()
            .includes((productSearch || "").toLowerCase()),
        );
  /* ================= AUTO SCROLL ================= */

  useEffect(() => {
    if (itemRefs.current[activeIndex]) {
      itemRefs.current[activeIndex].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [activeIndex, filteredProducts]);

  /* ================= ADD TO CART ================= */
  const addToCart = (product, quantity = 1) => {
    if (!product || !product._id) return;

    setCart((prevCart) => {
      const exists = prevCart.find(
        (item) => String(item.productId) === String(product._id),
      );

      if (exists) {
        return prevCart.map((item) =>
          String(item.productId) === String(product._id)
            ? {
                ...item,
                qty: item.qty + Number(quantity),
                amount: (item.qty + Number(quantity)) * item.price,
              }
            : item,
        );
      }

      return [
        ...prevCart,
        {
          productId: String(product._id), // ✅ ONLY THIS
          name: product.itemName,
          price: Number(product.salesRate),
          qty: Number(quantity),
          amount: Number(product.price) * Number(quantity),
        },
      ];
    });
  };

  /* ================= ADD PRODUCT ================= */
  const addSelectedProduct = () => {
    // 🔥 CUSTOMER FIRST VALIDATION
    if (!selectedCustomer || selectedCustomer === "") {
      alert("⚠️ Customer name must be selected first");
      requestAnimationFrame(() => {
        customerRef.current?.focus();
      });
      return;
    }

    const product = selectedProductRef.current;

    console.log("SELECTED PRODUCT:", product);
    // 🔥 CHECK DUPLICATE PRODUCT

    const productId = String(
      product.productId || product.id || product._id || "",
    ).trim();

    if (!productId || productId === "undefined") {
      alert("Invalid product selected");
      return;
    }
    const alreadyExists = cart.find(
      (item) => String(item.productId) === String(productId),
    );

    if (alreadyExists) {
      alert("You entered same product twice");

      setProductSearch("");

      selectedProductRef.current = null;

      setActiveIndex(0);

      requestAnimationFrame(() => {
        productRef.current?.focus();
      });

      return;
    }
    const safeQty = Number(qty);
    if (isNaN(safeQty) || safeQty <= 0) {
      alert("Invalid quantity");
      return;
    }

    if (safeQty > 99) {
      alert("Quantity must be less than 100");
      return;
    }
    const safeRate = Number(rate || product.price || 0);
    if (isNaN(safeRate) || safeRate <= 0) {
      alert("Invalid rate");
      return;
    }

    if (safeRate > 1000000) {
      alert("Rate must be less than 1,000,000");
      return;
    }

    if (isNaN(safeQty) || safeQty <= 0) {
      alert("Invalid quantity");
      return;
    }

    if (isNaN(safeRate) || safeRate <= 0) {
      alert("Invalid rate");
      return;
    }

    const newItem = {
      cartId: Date.now(),
      productId,
      name: product.name || product.itemName || "Unknown Product",
      price: safeRate,
      qty: safeQty,
      amount: safeQty * safeRate,

      // ✅ ADD THIS
      itemType: vatEnabled ? "Vat" : "Non Vat",
    };
    console.log("ADDING ITEM:", newItem);

    setCart((prev) => [...prev, newItem]);

    // RESET
    selectedProductRef.current = null;

    setProductSearch("");
    setQty(1);
    setRate(0);

    requestAnimationFrame(() => {
      productRef.current?.focus();
    });
  };

  /* ================= KEYBOARD FLOW ================= */

  const handleKeyNavigation = (e) => {
    const maxIndex = filteredProducts.length - 1;

    /* ===== CUSTOMER ===== */
    if (document.activeElement === customerRef.current) {
      if (e.key === "Enter") {
        e.preventDefault();

        requestAnimationFrame(() => {
          productRef.current?.focus();
        });
      }
    } else if (document.activeElement === productRef.current) {
      /* ===== PRODUCT ===== */
      // DOWN
      if (e.key === "ArrowDown") {
        e.preventDefault();

        setActiveIndex((prev) => (prev < maxIndex ? prev + 1 : 0));
      }

      // UP
      else if (e.key === "ArrowUp") {
        e.preventDefault();

        setActiveIndex((prev) => (prev > 0 ? prev - 1 : maxIndex));
      }

      // ENTER
      else if (e.key === "Enter") {
        e.preventDefault();

        const product = filteredProducts[activeIndex];

        if (!product) return;
        selectedProductRef.current = {
          productId: String(product.id),
          name: product.itemName,
          price: Number(product.salesRate),
        };

        setProductSearch(product.itemName);

        setQty(1);

        // ✅ AUTO SET RATE
        setRate(Number(product.price));

        // 🔥 VAT CONTROL
        if (product.stockType === "NON VAT") {
          setVatEnabled(false);
          setVat(0);
        } else {
          setVatEnabled(true);
          setVat(13);
        }
        requestAnimationFrame(() => {
          qtyRef.current?.focus();
          qtyRef.current?.select();
        });
      }
    } else if (document.activeElement === qtyRef.current) {
      /* ===== QTY ===== */
      if (e.key === "Enter") {
        e.preventDefault();

        requestAnimationFrame(() => {
          rateRef.current?.focus();
          rateRef.current?.select();
        });
      }
    } else if (document.activeElement === rateRef.current) {
      /* ===== RATE ===== */
      if (e.key === "Enter") {
        e.preventDefault();

        requestAnimationFrame(() => {
          if (!vatEnabled) {
            // 🔥 skip VAT completely
            discountRef.current?.focus();
            discountRef.current?.select();
          } else {
            vatRef.current?.focus();
            vatRef.current?.select();
          }
        });
      }
    } else if (document.activeElement === vatRef.current) {
      /* ===== VAT ===== */
      if (e.key === "Enter") {
        e.preventDefault();

        requestAnimationFrame(() => {
          // 🔥 If VAT disabled → skip field cleanly
          if (!vatEnabled) {
            discountRef.current?.focus();
            discountRef.current?.select();
            return;
          }

          // 🔥 If VAT enabled → normal flow
          discountRef.current?.focus();
          discountRef.current?.select();
        });
      }
    } else if (document.activeElement === discountRef.current) {
      /* ===== DISCOUNT ===== */
      if (e.key === "Enter") {
        e.preventDefault();

        requestAnimationFrame(() => {
          addBtnRef.current?.focus();
        });
      }
    } else if (document.activeElement === addBtnRef.current) {
      /* ===== ADD BUTTON ===== */
      if (e.key === "Enter") {
        e.preventDefault();

        addSelectedProduct();
      }
    }
  };
  /* ================= TOTAL ================= */

  const subTotal = cart.reduce((a, b) => a + Number(b.amount), 0);

  const vatAmount = (subTotal * Number(vat)) / 100;

  const grandTotal = subTotal + vatAmount - Number(discount);
  const total = cart.reduce((a, b) => a + Number(b.amount), 0);

  const taxableAmount = cart
    .filter((i) => i.itemType === "Vat")
    .reduce((a, b) => a + Number(b.amount), 0);

  const nonTaxableAmount = cart
    .filter((i) => i.itemType === "Non Vat")
    .reduce((a, b) => a + Number(b.amount), 0);

  const vatAmountFinal = (taxableAmount * Number(vat)) / 100;

  const netAmount = total + vatAmountFinal - Number(discount);

  /* ================= REFRESH BILLS ================= */

  const fetchBills = async () => {
    try {
      const res = await API.get("/bills");

      const billsData =
        res.data?.data || res.data?.bills || res.data?.result || res.data || [];

      setBills(Array.isArray(billsData) ? billsData : []);
    } catch (err) {
      console.log("Fetch Bills Error:", err);
    }
  };
  /* ================= DELETE BILL ================= */

  const handleDelete = async (id) => {
    try {
      if (!id) return;

      const confirmDelete = window.confirm(
        "Are you sure you want to delete this bill?",
      );

      if (!confirmDelete) return;

      await API.delete(`/bills/${id}`);

      await fetchBills(); // refresh UI immediately

      // ✅ IF CURRENT EDIT BILL DELETED
      if (editBillId === id) {
        setEditBillId(null);

        setCart([]);

        setSelectedCustomer("");

        setVat(13);

        setDiscount(0);
      }

      alert("Bill Deleted Successfully ✔");
    } catch (err) {
      console.log("DELETE ERROR:", err);

      alert("Delete failed");
    }
  };

  /* ================= EDIT BILL ================= */
  const handleEdit = (bill) => {
    try {
      if (!bill) return;

      const id = Number(bill.id || bill._id);

      if (!id || isNaN(id)) {
        alert("Invalid bill id");
        return;
      }
      setEditBillId(id);

      setSelectedCustomer(
        String(bill.customerId || bill.customerID || bill.CustomerID || ""),
      );

      setVat(Number(bill.vat || 13));
      setDiscount(Number(bill.discount || 0));

      // 🔥 IMPORTANT FIX: ensure full items structure
      const parsedItems = parseItems(bill.items);

      const loadedCart = parsedItems.map((item, index) => ({
        cartId: Date.now() + index,
        productId: String(item.productId || item._id || ""),
        name:
          item.name ||
          item.product_name ||
          item.productName ||
          "Unknown Product",
        qty: Number(item.qty || item.quantity || 1),
        price: Number(item.price || item.rate || 0),
        amount:
          Number(item.qty || item.quantity || 1) *
          Number(item.price || item.rate || 0),
      }));

      setCart(loadedCart);

      // 🔥 sync UI
      setProductSearch("");
      selectedProductRef.current = null;
      setActiveIndex(0);

      requestAnimationFrame(() => {
        productRef.current?.focus();
      });
    } catch (err) {
      console.log("EDIT ERROR:", err);
    }
  };

  /* ================= SAVE BILL ================= */
  const saveBill = async () => {
    try {
      if (!selectedCustomer) {
        return alert("Select customer");
      }

      if (!cart.length) {
        return alert("Add products first");
      }
      const items = cart
        .filter((it) => {
          return (
            it &&
            it.productId &&
            String(it.productId).trim() !== "" &&
            String(it.productId) !== "undefined" &&
            !isNaN(Number(it.qty)) &&
            Number(it.qty) > 0 &&
            !isNaN(Number(it.price)) &&
            Number(it.price) > 0
          );
        })
        .map((it) => ({
          productId: String(it.productId).trim(),
          name: it.name || "",
          qty: Number(it.qty),
          price: Number(it.price),
          amount: Number(it.qty) * Number(it.price),
        }));

      console.log("CART:", cart);
      console.log("FINAL ITEMS:", items);

      if (!items.length) {
        return alert("No valid products in cart");
      }

      const payload = {
        customerId: Number(selectedCustomer),
        items,

        subTotal: Number(subTotal),
        vat: Number(vat),
        vatAmount: Number(vatAmount),
        discount: Number(discount),
        grandTotal: Number(grandTotal),
      };

      console.log("SAVE PAYLOAD:", payload);

      // ✅ UPDATE BILL
      if (editBillId) {
        await API.put(`/bills/${editBillId}`, payload);
        alert("Bill Updated Successfully ✔");
      }

      // ✅ CREATE BILL
      else {
        await API.post("/bills", payload);
        alert("Bill Saved Successfully ✔");
      }

      // ✅ REFRESH
      await fetchBills();

      // ✅ RESET UI
      setEditBillId(null);
      setCart([]);
      setSelectedCustomer("");
      setVat(13);
      setDiscount(0);
      setQty(1);
      setProductSearch("");
      selectedProductRef.current = null;
      setActiveIndex(0);

      requestAnimationFrame(() => {
        customerRef.current?.focus();
      });
    } catch (err) {
      console.log("SAVE ERROR:", err);
      console.log("BACKEND:", err?.response?.data);

      alert(err?.response?.data?.message || err.message || "Save failed");
    }
  };
  /* ================= PRINT ================= */

  const printBill = () => {
    window.print();
  };

  /* ================= REMOVE ITEM ================= */

  const removeItem = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const customerData = customers.find((c) => c._id === selectedCustomer);

  const nepaliDate = new Date().toLocaleDateString("en-GB");

  return (
    <div className="bg-gray-100 min-h-screen">
      <Navbar />

      {/* ================= PRINT STYLE ================= */}

      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }

            .print-area,
            .print-area * {
              visibility: visible;
            }

            .print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }

            .print-hidden {
              display: none !important;
            }
          }
        `}
      </style>

      {/* ================= POS SECTION ================= */}

      <div className="p-3 print-hidden">
        <div className="bg-white p-4 rounded shadow flex gap-4 flex-wrap items-end">
          {/* CUSTOMER */}

          <div className="flex flex-col">
            <label className="font-semibold mb-1">Customer Name</label>

            <select
              ref={customerRef}
              value={selectedCustomer || ""}
              onChange={(e) => {
                console.log("SELECTED:", e.target.value);

                setSelectedCustomer(e.target.value);
              }}
              onKeyDown={handleKeyNavigation}
              className="border-2 border-gray-300 p-2 rounded w-52 outline-none focus:border-blue-500"
            >
              <option value="">Select Customer</option>

              {customers.map((c, index) => {
                const customerId =
                  c.CustomerID || c.customerId || c.id || c._id;

                const customerName = c.CustomerName || c.customerName || c.name;

                return (
                  <option key={customerId || index} value={customerId}>
                    {customerName}
                  </option>
                );
              })}
            </select>
          </div>

          {/* PRODUCT */}

          <div className="flex flex-col relative">
            <label className="font-semibold mb-1">Product Search</label>

            <input
              ref={productRef}
              type="text"
              placeholder="Search Product..."
              value={productSearch || ""}
              onChange={(e) => {
                setProductSearch(e.target.value);

                setActiveIndex(0);

                // 🔥 IMPORTANT FIX: clear previous selection
                selectedProductRef.current = null;
              }}
              onKeyDown={handleKeyNavigation}
              className="border-2 border-gray-300 p-2 rounded w-80 outline-none focus:border-blue-500"
            />

            {/* PRODUCT DROPDOWN */}

            {filteredProducts.length > 0 && (
              <div className="absolute top-full left-0 w-80 bg-white border shadow-lg max-h-72 overflow-y-auto z-50">
                {filteredProducts.map((p, index) => (
                  <div
                    key={p._id || index}
                    ref={(el) => (itemRefs.current[index] = el)}
                    className={`p-3 cursor-pointer border-b flex justify-between ${
                      activeIndex === index
                        ? "bg-blue-600 text-white"
                        : "hover:bg-gray-100"
                    }`}
                    onClick={() => {
                      selectedProductRef.current = {
                        productId: String(p._id || p.id),
                        name: p.itemName,
                        price: Number(p.salesRate),
                      };

                      setProductSearch(p.itemName); // ✅ FIXED
                      setRate(Number(p.salesRate)); // ✅ FIXED

                      setQty(1);

                      setRate(Number(p.salesRate));
                      // 🔥 VAT CONTROL
                      if (p.vat === "NO") {
                        setVatEnabled(false);
                        setVat(0);
                      } else {
                        setVatEnabled(true);
                        setVat(13);
                      }
                      console.log(
                        "SELECTED PRODUCT:",
                        selectedProductRef.current,
                      );

                      requestAnimationFrame(() => {
                        qtyRef.current?.focus();
                        qtyRef.current?.select();
                      });
                    }}
                  >
                    <span className="font-medium">{p.itemName}</span>
                    <span>Rs {p.salesRate}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* QTY */}

          <div className="flex flex-col">
            <label className="font-semibold mb-1">Qty</label>

            <input
              ref={qtyRef}
              type="number"
              min="1"
              value={qty || 1}
              onChange={(e) => setQty(Number(e.target.value) || 1)}
              onKeyDown={handleKeyNavigation}
              className="border-2 border-gray-300 p-2 rounded w-24 outline-none focus:border-blue-500"
            />
          </div>

          {/* RATE */}
          <div className="flex flex-col">
            <label className="font-semibold mb-1">Rate</label>

            <input
              ref={rateRef}
              type="number"
              value={Number.isFinite(rate) ? rate : 0}
              onChange={(e) => setRate(Number(e.target.value) || 0)}
              onKeyDown={handleKeyNavigation}
              className="border-2 border-gray-300 p-2 rounded w-24 outline-none focus:border-blue-500"
            />
          </div>

          {/* VAT */}

          <div className="flex flex-col">
            <label className="font-semibold mb-1">
              VAT % {vatEnabled ? "" : "(No VAT Product)"}
            </label>
            <input
              ref={vatRef}
              type="number"
              disabled={!vatEnabled}
              tabIndex={vatEnabled ? 0 : -1} // ✅ KEY FIX
              value={Number.isFinite(vat) ? vat : 0}
              onChange={(e) => setVat(Number(e.target.value) || 0)}
              onKeyDown={handleKeyNavigation}
              className={`border-2 p-2 rounded w-24 outline-none
    ${vatEnabled ? "border-gray-300 focus:border-blue-500" : "bg-gray-200 cursor-not-allowed"}`}
            />
          </div>

          {/* DISCOUNT */}

          <div className="flex flex-col">
            <label className="font-semibold mb-1">Discount</label>

            <input
              ref={discountRef}
              type="number"
              value={Number.isFinite(discount) ? discount : 0}
              onChange={(e) => setDiscount(Number(e.target.value) || 0)}
              onKeyDown={handleKeyNavigation}
              className="border-2 border-gray-300 p-2 rounded w-28 outline-none focus:border-blue-500"
            />
          </div>

          {/* ADD BUTTON */}

          <div className="flex flex-col">
            <label className="font-semibold mb-1">Add Product</label>

            <button
              ref={addBtnRef}
              onClick={addSelectedProduct}
              onKeyDown={handleKeyNavigation}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-semibold"
            >
              Add Item
            </button>
          </div>
        </div>

        {/* ACTION BUTTONS */}

        <div className="flex gap-3 mt-4">
          <button
            onClick={saveBill}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded"
          >
            {editBillId ? "Update Bill" : "Save Bill"}
          </button>
          <button
            onClick={printBill}
            className="bg-gray-800 hover:bg-black text-white px-6 py-2 rounded"
          >
            Print Invoice
          </button>
        </div>
      </div>

      {/* ================= INVOICE ================= */}

      <div className="p-6 bg-white print-area">
        {/* HEADER */}

        <div className="border-b pb-4">
          <div className="text-center">
            <h1 className="text-3xl font-bold">Systematic Software</h1>

            <p>Butwal, Nepal</p>

            <p>Phone: +977-9857024291</p>
          </div>

          <div className="flex justify-between mt-4 text-sm">
            <div>
              <p>
                Customer:{" "}
                {invoiceCustomer
                  ? invoiceCustomer.CustomerName ||
                    invoiceCustomer.customerName ||
                    invoiceCustomer.name
                  : "Walk-in Customer"}
              </p>

              <p>
                Phone:{" "}
                {invoiceCustomer
                  ? invoiceCustomer.PhoneNumber ||
                    invoiceCustomer.phone ||
                    invoiceCustomer.MobileNo ||
                    "-"
                  : "-"}
              </p>
            </div>

            <div>
              <p>Date: {nepaliDate}</p>
            </div>
          </div>
        </div>

        {/* TABLE */}

        <table className="w-full border mt-4 text-sm">
          <thead>
            <tr className="bg-gray-200">
              <th className="border p-2">SN</th>
              <th className="border p-2">Item Name</th>
              <th className="border p-2">Qty</th>
              <th className="border p-2">Rate</th>
              <th className="border p-2">Amt</th>
              <th className="border p-2">Item Type</th>
              <th className="border p-2 print-hidden">Action</th>
            </tr>
          </thead>
          <tbody>
            {cart.map((item, index) => (
              <tr key={item.cartId}>
                <td className="border p-2">{index + 1}</td>

                <td className="border p-2">{item.name}</td>

                <td className="border p-2">{item.qty}</td>

                <td className="border p-2">{item.price}</td>

                <td className="border p-2">{item.amount}</td>

                {/* ✅ NEW COLUMN */}
                <td className="border p-2">{item.itemType}</td>

                <td className="border p-2 print-hidden">
                  <button
                    onClick={() => removeItem(index)}
                    className="bg-red-600 text-white px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* TOTAL */}

        <div className="flex justify-end mt-5">
          <div className="border p-4 w-72 text-sm">
            <div className="flex justify-between">
              <span>Total</span>
              <span>{total.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span>Taxable Amount</span>
              <span>{taxableAmount.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span>Non Taxable</span>
              <span>{nonTaxableAmount.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span>VAT {vat}%</span>
              <span>{vatAmountFinal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span>Sub Total</span>
              <span>{total.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span>Discount</span>
              <span>{discount}</span>
            </div>

            <hr className="my-2" />

            <div className="flex justify-between font-bold text-lg">
              <span>Net Amount</span>
              <span>{netAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>
        {/* ================= HISTORY ================= */}
        <div className="mt-10 print:hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">📊 Bill History</h2>

            <span className="text-sm text-gray-500">
              Total Bills: {bills.length}
            </span>
          </div>

          {/* SEARCH */}
          <div className="bg-white p-3 shadow mb-4 flex gap-2">
            <input
              type="text"
              placeholder="Search invoice or customer..."
              className="border p-2 w-full"
            />
            <button className="bg-black text-white px-4">Search</button>
          </div>

          {/* GRID */}
          <div className="grid md:grid-cols-3 gap-5">
            {bills.map((b, index) => {
              const invoiceId = String(b?.id || b?._id || `INV-${index}`);
              const customerObj = customers.find(
                (c) =>
                  String(c.CustomerID || c.customerId || c.id || c._id) ===
                  String(b.customerId),
              );

              const customerName =
                customerObj?.CustomerName ||
                customerObj?.customerName ||
                customerObj?.name ||
                "Walk-in Customer";

              const items = parseItems(b.items);
              return (
                <div
                  key={invoiceId}
                  className="bg-white border rounded-xl shadow hover:shadow-lg p-4"
                >
                  {/* HEADER */}
                  <div className="flex justify-between items-center border-b pb-2 mb-2">
                    <h3 className="font-bold text-blue-600">
                      INV #{invoiceId.slice(-6).toUpperCase()}
                    </h3>

                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {b.createdAt
                        ? new Date(b.createdAt).toLocaleDateString()
                        : "N/A"}
                    </span>
                  </div>

                  {/* CUSTOMER */}
                  <div className="text-sm space-y-1 mb-2">
                    <p>
                      <span className="font-semibold">Customer:</span>{" "}
                      {customerName}
                    </p>

                    <p>
                      <span className="font-semibold">Items:</span>{" "}
                      {items.length}
                    </p>
                  </div>

                  {/* ITEMS LIST (FIX: SHOW INNER DATA PROPERLY) */}
                  <div className="bg-gray-50 p-2 rounded mb-2 max-h-32 overflow-auto text-xs">
                    {items.length > 0 ? (
                      items.map((it, i) => {
                        const name =
                          it.name ||
                          it.product_name ||
                          it.productName ||
                          "Unknown";

                        const qty = Number(it.qty || it.quantity || 0);

                        const price = Number(it.price || it.rate || 0);

                        return (
                          <div
                            key={i}
                            className="flex justify-between border-b py-1"
                          >
                            <div>
                              <p className="font-medium">{name}</p>
                              <p className="text-gray-500">Qty: {qty}</p>
                            </div>

                            <div className="text-right">
                              <p>Rs {price}</p>
                              <p className="font-semibold">Rs {qty * price}</p>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-gray-500">No items found</p>
                    )}
                  </div>

                  {/* TOTALS */}
                  <div className="text-sm space-y-1 bg-gray-50 p-2 rounded mb-3">
                    <p>Subtotal: Rs {b.subTotal || 0}</p>
                    <p>VAT: Rs {b.vatAmount || 0}</p>
                    <p>Discount: Rs {b.discount || 0}</p>
                    <p className="font-bold text-green-600">
                      Grand Total: Rs {b.grandTotal || 0}
                    </p>
                  </div>

                  {/* ACTIONS */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(b)}
                      className="flex-1 bg-blue-600 text-white py-1 rounded"
                    >
                      ✏️ Edit
                    </button>

                    <button
                      onClick={() => handleDelete(invoiceId)}
                      className="flex-1 bg-red-600 text-white py-1 rounded"
                    >
                      🗑 Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
