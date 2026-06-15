import { useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login", // ✅ FIXED URL
        {
          email,
          password,
        },
      );

      // save token
      localStorage.setItem("token", res.data.token);

      alert("Login Successful ✅");

      // navigate to Home
      navigate("/home");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Login failed ❌");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-indigo-500 via-purple-500 to-pink-500 p-4">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
        {/* IMAGE */}
        <div className="md:w-1/2 flex items-center justify-center bg-gray-50 p-6">
          <img
            src="/billing.jpeg" // ✅ FIXED
            alt="Billing"
            className="w-full max-w-sm h-75 md:h-100 object-contain"
          />
        </div>

        {/* FORM */}
        <div className="md:w-1/2 flex items-center justify-center p-8">
          <div className="w-full max-w-md space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 text-center">
              Welcome to Billing System 👋
            </h1>

            <form className="space-y-4" onSubmit={handleLogin}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 border rounded-lg"
                required
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border rounded-lg"
                required
              />

              <button className="w-full bg-indigo-600 text-white py-3 rounded-lg">
                Login
              </button>
            </form>

            <p className="text-center text-sm">
              Don’t have account?{" "}
              <span
                onClick={() => navigate("/register")}
                className="text-indigo-600 cursor-pointer hover:underline"
              >
                Register
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
