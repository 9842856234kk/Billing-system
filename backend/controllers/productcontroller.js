import sql from "../config/db.js";

/* ================= ADD PRODUCT ================= */
export const addProduct = async (req, res) => {
  try {
    const {
      itemCode,
      itemName,
      unit,
      opQty,
      purchaseRate,
      groupName,
      stockType,
      stockMaintain,
      hsCode,
      salesRate,
    } = req.body;

    if (!itemName || !salesRate) {
      return res.status(400).json({
        message: "Item name and sales rate required",
      });
    }

    const result = await sql.query`
      INSERT INTO Products (
        itemCode,
        itemName,
        unit,
        opQty,
        purchaseRate,
        groupName,
        stockType,
        stockMaintain,
        hsCode,
        salesRate
      )
      OUTPUT INSERTED.id
      VALUES (
        ${itemCode || ""},
        ${itemName},
        ${unit || ""},
        ${Number(opQty || 0)},
        ${Number(purchaseRate || 0)},
        ${groupName || ""},
        ${stockType || "VAT"},
        ${stockMaintain || "YES"},
        ${hsCode || ""},
        ${Number(salesRate || 0)}
      )
    `;

    return res.status(201).json({
      message: "Product added successfully",
      id: result.recordset[0].id,
    });
  } catch (err) {
    console.log("🔥 DB ERROR:", err.message);
    return res.status(500).json({ message: err.message });
  }
};
/* ================= GET PRODUCTS ================= */
export const getProducts = async (req, res) => {
  try {
    const result = await sql.query`
      SELECT * FROM Products
    `;

    return res.json(result.recordset);
  } catch (err) {
    console.log("GET PRODUCTS ERROR:", err);
    return res.status(500).json({ message: "Server Error" });
  }
};
/* ================= DELETE PRODUCT ================= */
export const deleteProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!id) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    const result = await sql.query`
      DELETE FROM Products WHERE id = ${id}
    `;

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
};

/* ================= UPDATE PRODUCT ================= */
export const updateProduct = async (req, res) => {
  try {
    const id = req.params.id;

    const {
      itemCode,
      itemName,
      unit,
      opQty,
      purchaseRate,
      groupName,
      stockType,
      stockMaintain,
      hsCode,
      salesRate,
    } = req.body;

    // Basic validation
    if (!itemName || !itemCode) {
      return res.status(400).json({
        message: "Item Code and Item Name are required",
      });
    }

    const result = await sql.query`
      UPDATE Products
      SET
        itemCode = ${itemCode},
        itemName = ${itemName},
        unit = ${unit},
        opQty = ${opQty || 0},
        purchaseRate = ${purchaseRate || 0},
        groupName = ${groupName},
        stockType = ${stockType},
        stockMaintain = ${stockMaintain},
        hsCode = ${hsCode},
        salesRate = ${salesRate || 0}
      WHERE id = ${id}
    `;

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({
      message: "Product updated successfully",
    });
  } catch (err) {
    console.log("UPDATE PRODUCT ERROR:", err);
    res.status(500).json({
      message: "Server Error",
      error: err.message,
    });
  }
};
