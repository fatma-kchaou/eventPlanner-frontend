"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import api from "../api/axios"; 
import axios from "axios";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      const response = await api.post("login", { email, password });
      
     
      const { user, access_token } = response.data;


      localStorage.setItem("token", access_token);
      localStorage.setItem("user", JSON.stringify(user));

      window.dispatchEvent(new Event("authChange"));

      const role = (user.role || "").toLowerCase();
      if (role === "admin") {
        router.push("/CategoriesList"); 
      } else {
        router.push("/");
      }
      
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || "Login failed");
      } else {
        setError("An unexpected error occurred");
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8F8FA]">
      <div className="hidden lg:block relative w-[600px] h-screen flex-shrink-0">
        <Image
          src="/log.jpg"
          fill
          style={{ objectFit: 'cover' }}
          alt="Event background"
          priority
        />
        <div className="absolute inset-0 bg-[#131315] opacity-40" />
        <div className="absolute inset-x-0 top-[200px] flex flex-col items-center font-inter text-center">
          <h1 className="text-[40px] font-bold text-white mt-[100px]">
            Hello Friend
          </h1>
          <p className="text-[16px] text-white px-20 mt-10 leading-relaxed">
            To keep connected with us provide us with your information
          </p>
          <Link
            href="/signup"
            className="mt-10 flex items-center justify-center w-[133px] h-[49px] bg-white/40 text-white font-medium rounded-lg hover:bg-white/30 transition-all border border-transparent hover:border-white/50 shadow-lg"
          >
            Signup
          </Link>
        </div>
      </div>

      <div className="w-full lg:w-[840px] h-screen flex items-center justify-center bg-[#F8F8FA] px-8">
        <div className="w-full max-w-md">
          <h1 className="font-inter font-semibold text-[24px] text-center ">
            Event <span className="text-[#7848F4]">Planner</span>
          </h1>

          <h1 className="font-inter text-[36px] font-bold text-center mt-10">
            Sign In to Event Planner
          </h1>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mt-4 text-center text-sm font-medium">
              {error}
            </div>
          )}

          <form className="space-y-7 mt-10" onSubmit={handleSubmit}>
            <div>
              <label className="block text-[12px] font-bold text-gray-400 uppercase mb-2 tracking-wider">
                Your Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full px-5 py-4 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7848F4] outline-none transition-all"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[12px] font-bold text-gray-400 uppercase tracking-wider">
                  Password
                </label>
                <Link href="/forgot-password"  className="text-[14px] text-gray-400 hover:text-[#7848F4] transition-colors">
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full px-5 py-4 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7848F4] outline-none transition-all"
              />
            </div>

            <button 
              type="submit" 
              className="w-full py-4 bg-[#7848F4] text-white font-bold rounded-lg hover:bg-[#6b4ee0] transition shadow-lg shadow-purple-100 mt-4"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}