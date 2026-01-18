"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import api from "../api/axios"; 
import axios from "axios";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [profile_image, setProfileImage] = useState<File | null>(null);
  const [error, setError] = useState("");

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const formData = new FormData();
  formData.append("name", name);
  formData.append("email", email);
  formData.append("password", password);
  formData.append("password_confirmation", passwordConfirm);
  if (profile_image) {
      if (!profile_image.type.startsWith('image/')) {
        setError("Le fichier sélectionné n'est pas une image valide (JPEG, PNG, etc.).");
        return;
      }
      if (profile_image.size > 2048 * 1024) {
        setError("L'image est trop lourde. Taille maximale : 2MB.");
        return;
      }
      formData.append("profile_image", profile_image);
    }
    
  try {
    const response = await api.post("/signup", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });


    const { access_token, user } = response.data;
    localStorage.setItem("access_token", access_token);
    localStorage.setItem("user", JSON.stringify(user));
    window.location.href = "/login"; 

  } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || "Signup failed");
      } else {
        setError("Signup failed");
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8F8FA]">
      
      <div className="hidden lg:block relative w-[600px] h-screen flex-shrink-0">
      <Image
                src="/insc.png"
                alt="Event background"
                fill
                sizes="600px"  
                className="object-cover"
                priority
              />        <div className="absolute inset-0 bg-[#131315] opacity-40" />
        <div className="absolute inset-x-0 top-70 flex flex-col items-center font-inter">
          <h1 className="text-[40px] font-bold text-white leading-none text-center">
            Welcome<br />back
          </h1>
        </div>
        <div className="absolute top-100 left-[74px] w-[452px] font-inter">
          <p className="text-[16px] font-normal text-white leading-relaxed">
            To keep connected with us provide us with your information
          </p>
        </div>
        <div className="absolute top-[460px] left-[233.5px]">
          <Link
            href="/login"
            className="flex items-center justify-center w-[133px] h-[49px] bg-white/40 text-white font-medium rounded-lg hover:bg-white/30 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            Signin
          </Link>
        </div>
      </div>

      <div className="w-full lg:w-[840px] h-screen flex items-center justify-center bg-[#F8F8FA] px-12">
        <div className="w-full max-w-md">
          <h1 className="font-inter font-semibold text-[24px] leading-[100%] tracking-[0%] text-center mb-10">
            Event <span className="text-[#7848F4]">Planner</span>
          </h1>
          <h2 className="font-inter text-[36px] leading-[100%] font-bold text-center mb-4">
            Sign Up to Event Planner
          </h2>

          {error && <p className="text-red-500 text-center mt-2">{error}</p>}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="font-inter block text-[16px] font-normal uppercase mb-2">Your Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" required className="w-full px-5 py-4 text-[12px] bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#7C5DFF] focus:border-[#7C5DFF] placeholder-gray-400" />
            </div>

            <div>
              <label className="font-inter block text-[16px] font-normal uppercase mb-2">Your Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required className="w-full px-5 py-4 text-[12px] bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#7C5DFF] focus:border-[#7C5DFF] placeholder-gray-400" />
            </div>

            <div>
              <label className="font-inter block text-[16px] font-normal uppercase mb-2">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required className="w-full px-5 py-4 text-[12px] bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#7C5DFF] focus:border-[#7C5DFF] placeholder-gray-400" />
            </div>

            <div>
              <label className="font-inter block text-[16px] font-normal uppercase mb-2">Confirm Password</label>
              <input type="password" value={passwordConfirm} onChange={(e) => setPasswordConfirm(e.target.value)} placeholder="Confirm your password" required className="w-full px-5 py-4 text-[12px] bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#7C5DFF] focus:border-[#7C5DFF] placeholder-gray-400" />
            </div>

            <div>
              <label htmlFor="profile_image" className="font-inter block text-[16px] font-normal uppercase mb-2">Your Image</label>
              <input id="profile_image" type="file" accept="image/*" onChange={(e) => e.target.files && setProfileImage(e.target.files[0])} className="w-full px-5 py-4 text-[12px]" />
            </div>

            <button type="submit" className="w-full py-4 bg-[#7848F4] text-white font-medium rounded-lg hover:bg-[#6b4ee0] transition shadow-md placeholder-gray-400">
              Sign Up
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
