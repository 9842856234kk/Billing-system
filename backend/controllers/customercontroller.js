import sql from "../config/db.js";

/* ================= ADD CUSTOMER ================= */
export const addCustomer = async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;

    // VALIDATION
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Customer name required" });
    }

    if (phone) {
      if (!/^\d+$/.test(phone)) {
        return res
          .status(400)
          .json({ message: "Phone must contain only numbers" });
      }

      if (phone.length > 10) {
        return res.status(400).json({ message: "Phone must be max 10 digits" });
      }
    }

    if (email && !/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // INSERT INTO SQL SERVER
    const result = await sql.query`
      INSERT INTO Customers (name, phone, email, address)
      VALUES (${name.trim()}, ${phone || ""}, ${email?.trim() || ""}, ${address || ""});

      SELECT SCOPE_IDENTITY() AS id;
    `;

    res.status(201).json({
      message: "Customer created successfully",
      customerId: result.recordset[0].id,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};

/* ================= GET CUSTOMERS ================= */
export const getCustomers = async (req, res) => {
  try {
    const result = await sql.query`
      SELECT * FROM Customers ORDER BY createdAt DESC
    `;

    res.json(result.recordset);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};

/* ================= UPDATE CUSTOMER ================= */
export const updateCustomer = async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;
    const id = req.params.id;

    // VALIDATION
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Customer name required" });
    }

    if (phone) {
      if (!/^\d+$/.test(phone)) {
        return res
          .status(400)
          .json({ message: "Phone must contain only numbers" });
      }

      if (phone.length > 10) {
        return res.status(400).json({ message: "Phone must be max 10 digits" });
      }
    }

    if (email && !/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // UPDATE SQL SERVER
    await sql.query`
      UPDATE Customers
      SET
        name = ${name.trim()},
        phone = ${phone || ""},
        email = ${email?.trim() || ""},
        address = ${address || ""}
      WHERE id = ${id}
    `;

    res.json({ message: "Customer updated successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};

/* ================= DELETE CUSTOMER ================= */
export const deleteCustomer = async (req, res) => {
  try {
    const id = req.params.id;

    const result = await sql.query`
      DELETE FROM Customers WHERE id = ${id}
    `;

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
