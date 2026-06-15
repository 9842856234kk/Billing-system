/* eslint-disable no-undef */
import sql from "mssql";
import dotenv from "dotenv";

dotenv.config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,

  options: {
    encrypt: false,
    trustServerCertificate: true,
  },

  port: 1433,
};

export const connectDB = async () => {
  try {
    await sql.connect(config);
    console.log("✅ MSSQL Connected");
  } catch (err) {
    console.log("❌ DB Connection Error:", err.message);
  }
};

export default sql;
