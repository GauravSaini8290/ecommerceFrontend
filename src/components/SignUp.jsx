import axios from "axios";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
const SignUp = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const res = await axios.post(
        `${BACKEND_URL}/auth/signup`,
        {
          fullName: data.fullName,
          email: data.email,
          password: data.password,
        },
        { withCredentials: true },
      );
      navigate("/login");
    } catch (error) {
      setLoading(false);
      setApiError(
        error.response?.data?.message ||
          error.message ||
          "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-2">
          Create Account
        </h1>

        <p className="text-gray-500 text-center mb-8">
          Please fill in your details to register
        </p>

        <form className="space-y-2" onSubmit={handleSubmit(onSubmit)}>
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>

            <input
              {...register("fullName", {
                required: "name is required",
                minLength: { value: 2, message: "Min length is 2" },
              })}
              type="text"
              placeholder="Enter your full name"
              className="w-full px-2 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-black focus:border-transparent"
            />
          </div>
          {/* <p className="text-red-400 font-semibold text-[12px]">
            {}
          </p> */}

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>

            <input
              type="email"
              {...register("email", {
                required: "email is required",
                minLength: { value: 2, message: "Min length is 2" },
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message: "Please enter a valid email",
                },
              })}
              placeholder="Enter your email"
              className="w-full px-2 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-black focus:border-transparent"
            />
          </div>
          {/* <p className="text-red-400 font-semibold text-[12px]">
            {errors.email?.message}
          </p> */}
          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>

            <input
              type="password"
              {...register("password", {
                required: "password is required",
                minLength: { value: 2, message: "Min length is 2" },
                pattern: {
                  value:
                    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                  message:
                    "Password must contain uppercase, lowercase, number and special character",
                },
              })}
              placeholder="Enter your password"
              className="w-full px-2 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-black focus:border-transparent"
            />
          </div>
          <p className="text-red-400 font-semibold text-[12px]">
            {errors.fullName?.message ||errors.email?.message||errors.password?.message || apiError}
          </p>

          {/* Submit Button */}
          <button
            disabled={loading}
            type="submit"
            className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-400 transition duration-300"
          >
            {loading?"acount creating":"Create Account"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?
          <span
            className="text-black font-semibold ml-1 cursor-pointer"
            onClick={() => navigate("/login")}
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
