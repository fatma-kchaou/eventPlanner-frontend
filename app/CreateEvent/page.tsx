"use client";

import Header from "../Header";
import React, { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import api from "../api/axios";
import axios from "axios";

interface Category {
  id: number;
  name: string;
}

export default function CreateEventPage() {
  const router = useRouter();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    start_date: "",
    end_date: "",
    place: "",
    price: "",
    category_id: "",
    capacity: "",
    is_free: true,
  });
  const [pricing, setPricing] = useState("Free Access");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loadingAccess, setLoadingAccess] = useState(true);
  
  useEffect(() => {
    const checkAccess = () => {
      const token = localStorage.getItem("jwt_token") || localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      setLoadingAccess(false);
    };

    checkAccess();
  }, [router]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await api.get("/categories");
        setCategories(res.data.data.data);
      } catch {
        setError("Impossible de charger les catégories");
      }
    };
    loadCategories();
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  // --- Soumission du formulaire ---
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const formatDatetime = (datetime: string) => {
      return datetime.replace("T", " ") + ":00"; 
    };
    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("start_date", formatDatetime(form.start_date));
      formData.append("end_date", formatDatetime(form.end_date));
      formData.append("place", form.place);
      formData.append("capacity", form.capacity);
      formData.append("category_id", form.category_id);
      formData.append("is_free", pricing === "Free Access" ? "1" : "0");
      if (pricing === "Paid") formData.append("price", form.price);
      if (image) formData.append("image", image);
      formData.append("status", "active");

      await api.post("/events", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess("Événement créé avec succès !");
      setForm({
        title: "",
        description: "",
        start_date: "",
        end_date: "",
        place: "",
        price: "",
        category_id: "",
        capacity: "",
        is_free: true,
      });
      setPricing("Free Access");
      setImage(null);
      setPreview(null);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) setError(err.response?.data?.message || "Échec de la création");
      else setError("Une erreur inattendue est survenue");
    }
  };

  if (loadingAccess) {
    return <p className="text-center mt-10 text-gray-400">Vérification de accès...</p>;
  }

  const inputBase =
    "w-full px-4 py-3 rounded-lg border border-gray-100 bg-white focus:ring-1 focus:ring-purple-500 outline-none transition-all placeholder:text-gray-400 placeholder:text-xs text-sm";
  const labelStyle = "block text-[11px] font-medium text-black mb-1.5";

  return (
    <div className="min-h-screen bg-[#F8F8FA]">
      <Header />
      <div className="pt-8 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            <h1 className="text-center text-3xl font-bold mb-10">Create Event</h1>

            <div>
              <label className={labelStyle}>Event Title</label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Title"
                className={inputBase}
                required
              />
            </div>

            <div>
              <label className={labelStyle}>Category</label>
              <div className="relative">
                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  className={`${inputBase} appearance-none pr-10 ${!form.category_id ? "text-gray-400" : "text-black"}`}
                  required
                >
                  <option value="" disabled>Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-600 w-5 h-5 pointer-events-none" />
              </div>
            </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelStyle}>Start date</label>
              <input 
                type={form.start_date ? "datetime-local" : "text"}
                onFocus={(e) => (e.target.type = "datetime-local")}
                onBlur={(e) => !form.start_date && (e.target.type = "text")}
                name="start_date" 
                value={form.start_date} 
                onChange={handleChange} 
                placeholder="date" 
                className={`${inputBase} ${!form.start_date ? "text-gray-400" : "text-black"}`} 
                required 
              />
            </div>
            <div>
              <label className={labelStyle}>End date</label>
              <input 
                type={form.end_date ? "datetime-local" : "text"} 
                onFocus={(e) => (e.target.type = "datetime-local")}
                onBlur={(e) => !form.end_date && (e.target.type = "text")}
                name="end_date" 
                value={form.end_date} 
                onChange={handleChange} 
                placeholder="date" 
                className={`${inputBase} ${!form.end_date ? "text-gray-400" : "text-black"}`} 
                required 
              />
            </div>
          </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelStyle}>Place</label>
                <input type="text" name="place" value={form.place} onChange={handleChange} placeholder="Place" className={inputBase} required />
              </div>
              <div>
                <label className={labelStyle}>Capacity</label>
                <input type="number" name="capacity" value={form.capacity} onChange={handleChange} placeholder="Capacity" className={inputBase} required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelStyle}>Pricing</label>
                <div className="relative">
                  <select
                    value={pricing}
                    onChange={(e) => setPricing(e.target.value)}
                    className={`${inputBase} appearance-none pr-10 ${
                      pricing === "Free Access" ? "text-gray-400" : "text-black"
                    }`}
                  >
                    <option>Free Access</option>
                    <option>Paid</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-600 w-5 h-5 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className={labelStyle}>Amount</label>
                <input
                  type="text"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Amount"
                  disabled={pricing === "Free Access"}
                  className={`${inputBase} ${pricing === "Free Access" ? "bg-gray-50 border-none" : ""}`}
                />
              </div>
            </div>

            <div className="pt-10">
              <h2 className="text-center text-3xl font-bold mb-10">Event Description</h2>

              <div className="mb-6">
                <label className={labelStyle}>Event Image</label>
                <div className="relative w-full h-56 bg-[#ECECEC] rounded-2xl flex items-center justify-center overflow-hidden">
                  <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                  {preview ? (
                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <svg 
                        xmlns="http://www.w3.org/2000/svg" 
                        width="22" 
                        height="18" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        stroke="#9CA3AF" 
                        strokeWidth="1.5" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                      >
                        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                        <circle cx="12" cy="13" r="3" />
                      </svg>                  )}
                  </div>
              </div>

              <div className="mb-6">
                <label className={labelStyle}>Event Description</label>
                <textarea
                  name="description"
                  rows={6}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Type here..."
                  className={`${inputBase} resize-none pt-4`}
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-center text-sm">{error}</p>}
            {success && <p className="text-green-500 text-center text-sm">{success}</p>}

            <button type="submit" className="w-full bg-[#7848F4] hover:bg-[#6636e0] text-white font-medium py-4 rounded-xl transition-all shadow-sm">
              Create event
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
