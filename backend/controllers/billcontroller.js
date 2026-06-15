import sql from "../config/db.js";

/* ================= CREATE BILL ================= */
export const createBill = async (req, res) => {
  try {
    const {
      customerId,
      items,
      subTotal,
      vat,
      vatAmount,
      discount,
      deliveryCharge = 0,
      grandTotal,
    } = req.body;

    // ✅ VALIDATION
    const cid = parseInt(customerId);
    if (isNaN(cid)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customerId",
      });
    }

    // ✅ SAFE VALUES
    const safeCustomerId = Number(customerId);
    const safeSubTotal = Number(subTotal || 0);
    const safeVat = Number(vat || 0);
    const safeVatAmount = Number(vatAmount || 0);
    const safeDiscount = Number(discount || 0);
    const safeDeliveryCharge = Number(deliveryCharge || 0);
    const safeGrandTotal = Number(grandTotal || 0);

    // ✅ CHECK CUSTOMER ID
    if (isNaN(safeCustomerId)) {
      return res.status(400).json({
        success: false,
        message: "Customer ID must be numeric",
      });
    }

    // ================= INSERT BILL =================
    const billResult = await sql.query(`
  INSERT INTO Bills (
  customerId,
  subTotal,
  vat,
  vatAmount,
  discount,
  deliveryCharge,
  grandTotal,
  createdAt
)
      VALUES (
        ${safeCustomerId},
        ${safeSubTotal},
        ${safeVat},
        ${safeVatAmount},
        ${safeDiscount},
        ${safeDeliveryCharge},
        ${safeGrandTotal},
        GETDATE()
      );

      SELECT SCOPE_IDENTITY() AS id;
    `);

    const billId = billResult.recordset[0].id;

    // ================= INSERT ITEMS =================
    for (const item of items) {
      const productId = item.productId || "";

      const name = (item.name || "").replace(/'/g, "");

      const qty = Number(item.qty || 0);

      const price = Number(item.price || 0);

      await sql.query(`
        INSERT INTO BillItems (
          billId,
          productId,
          name,
          qty,
          price
        )
        VALUES (
          ${billId},
          '${productId}',
          '${name}',
          ${qty},
          ${price}
        )
      `);
    }

    return res.status(201).json({
      success: true,
      message: "Bill created successfully",
      billId,
    });
  } catch (err) {
    console.log("❌ CREATE BILL ERROR:", err.message);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= GET ALL BILLS ================= */
export const getBills = async (req, res) => {
  try {
    const billsResult = await sql.query(`
      SELECT * FROM Bills ORDER BY id DESC
    `);

    const bills = billsResult.recordset;

    // attach items to each bill
    for (let bill of bills) {
      const itemsResult = await sql.query(`
        SELECT * FROM BillItems WHERE billId = ${bill.id}
      `);

      bill.items = itemsResult.recordset;
    }

    return res.json({
      success: true,
      data: bills,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= GET SINGLE BILL ================= */
export const getBillById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const billResult = await sql.query(`
      SELECT * FROM Bills WHERE id = ${id}
    `);

    const itemsResult = await sql.query(`
      SELECT * FROM BillItems WHERE billId = ${id}
    `);

    if (!billResult.recordset[0]) {
      return res.status(404).json({
        success: false,
        message: "Bill not found",
      });
    }

    return res.json({
      success: true,
      bill: billResult.recordset[0],
      items: itemsResult.recordset,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= UPDATE BILL ================= */

export const updateBill = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid bill id",
      });
    }

    let {
      customerId,
      items = [],
      subTotal,
      vat,
      vatAmount,
      discount,
      grandTotal,
    } = req.body;

    // ✅ FORCE ARRAY SAFETY
    if (!Array.isArray(items)) items = [];

    console.log("UPDATE BODY:", req.body);

    const pool = await sql.connect();

    // ================= UPDATE BILL =================
    await pool
      .request()
      .input("id", sql.Int, id)
      .input("customerId", sql.Int, Number(customerId) || null)
      .input("subTotal", sql.Decimal(18, 2), Number(subTotal) || 0)
      .input("vat", sql.Decimal(18, 2), Number(vat) || 0)
      .input("vatAmount", sql.Decimal(18, 2), Number(vatAmount) || 0)
      .input("discount", sql.Decimal(18, 2), Number(discount) || 0)
      .input("grandTotal", sql.Decimal(18, 2), Number(grandTotal) || 0).query(`
        UPDATE Bills
        SET
          customerId = @customerId,
          subTotal = @subTotal,
          vat = @vat,
          vatAmount = @vatAmount,
          discount = @discount,
          grandTotal = @grandTotal
        WHERE id = @id
      `);

    // ================= DELETE OLD ITEMS =================
    await pool
      .request()
      .input("billId", sql.Int, id)
      .query(`DELETE FROM BillItems WHERE billId = @billId`);

    // ================= INSERT NEW ITEMS =================
    for (const item of items) {
      if (!item) continue;

      const productId =
        item.productId && item.productId !== "undefined"
          ? String(item.productId)
          : null;

      const name = item.name || "Unknown";
      const qty = Number(item.qty) || 0;
      const price = Number(item.price) || 0;

      if (!productId || qty <= 0 || price <= 0) {
        console.log("SKIPPED ITEM:", item);
        continue;
      }

      await pool
        .request()
        .input("billId", sql.Int, id)
        .input("productId", sql.VarChar(100), productId)
        .input("name", sql.VarChar(255), name)
        .input("qty", sql.Int, qty)
        .input("price", sql.Decimal(18, 2), price).query(`
          INSERT INTO BillItems
          (billId, productId, name, qty, price)
          VALUES
          (@billId, @productId, @name, @qty, @price)
        `);
    }

    return res.status(200).json({
      success: true,
      message: "Bill updated successfully",
    });
  } catch (err) {
    console.log("❌ UPDATE ERROR:", err);
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
/* ================= DELETE BILL ================= */
export const deleteBill = async (req, res) => {
  try {
    const id = Number(req.params.id);

    await sql.query(`
      DELETE FROM BillItems WHERE billId = ${id}
    `);

    await sql.query(`
      DELETE FROM Bills WHERE id = ${id}
    `);

    return res.json({
      success: true,
      message: "Bill deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
