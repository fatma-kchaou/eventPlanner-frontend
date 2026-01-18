"use client";
import Header from "../Header";
import React, { useEffect, useState, ChangeEvent, FormEvent } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import api from "../api/axios";
import axios from "axios";

interface Category {
  id: number;
  name: string;
}

interface ApiEvent {
  id: number;
  title?: string;
  description?: string;
  start_date?: string;
  end_date?: string;
  place?: string;
  price?: string;
  category?: Category;
  capacity?: number;
  created_by?: string;
  is_free?: boolean;
  status?: string;
  image?: string;
}

export default function EditEventPage() {
  const searchParams = useSearchParams();
  const eventId = searchParams.get("id");
  const router = useRouter();

  const formatDateForInput = (dateStr?: string) =>
    dateStr ? new Date(dateStr).toISOString().slice(0, 10) : "";

  const backendUrl = "http://localhost:8000"; 

  const [categories, setCategories] = useState<Category[]>([]);
  const [authorized, setAuthorized] = useState(false);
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
    status: "active",
    image: null as File | null,
    image_url: "",
  });
  const [pricing, setPricing] = useState("Free Access");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const inputBase =
    "w-full px-4 py-3 rounded-lg border border-gray-100 bg-white focus:ring-1 focus:ring-purple-500 outline-none transition-all placeholder:text-gray-400 placeholder:text-xs text-sm";
  const labelStyle = "block text-[11px] font-medium text-black mb-1.5";

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const res = await api.get("/me");
        if (res.data.role !== "admin") {
          router.push("/");
          return;
        }
        setAuthorized(true);
      } catch {
        router.push("/login");
      }
    };
    checkAdmin();
  }, [router]);

  useEffect(() => {
    if (!authorized) return;

    const loadData = async () => {
      try {
        const resCats = await api.get("/categories");
        const cats = Array.isArray(resCats.data.data.data)
          ? resCats.data.data.data
          : [];
        setCategories(cats);

        if (eventId) {
          const resEvent = await api.get(`/events/${eventId}`);
          const ev: ApiEvent = resEvent.data.data;

          let imageUrl = "";
          if (ev.image) {
            imageUrl = `${backendUrl}/storage/${ev.image}`;
          }

          setForm({
            title: ev.title ?? "",
            description: ev.description ?? "",
            start_date: formatDateForInput(ev.start_date),
            end_date: formatDateForInput(ev.end_date),
            place: ev.place ?? "",
            price: ev.price ?? "",
            category_id: ev.category?.id ? String(ev.category.id) : "",
            capacity: ev.capacity ? String(ev.capacity) : "",
            is_free: ev.is_free ?? true,
            status: ev.status ?? "active",
            image: null,
            image_url: imageUrl,
          });

          setPricing(ev.is_free ? "Free Access" : "Paid");
        }
      } catch {
        setError("Impossible de charger les catégories ou l'événement");
      }
    };
    loadData();
  }, [authorized, eventId]);

  useEffect(() => {
    return () => {
      if (form.image_url.startsWith("blob:")) URL.revokeObjectURL(form.image_url);
    };
  }, [form.image_url]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (form.image_url.startsWith("blob:")) URL.revokeObjectURL(form.image_url);

    setForm((prev) => ({ ...prev, image: file, image_url: URL.createObjectURL(file) }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!eventId) {
      setError("ID de l'événement manquant");
      return;
    }

    try {
      let res;
      if (form.image) {
        const formData = new FormData();
        formData.append("title", form.title);
        formData.append("description", form.description);
        formData.append("start_date", form.start_date);
        formData.append("end_date", form.end_date);
        formData.append("place", form.place);
        formData.append("capacity", String(Number(form.capacity) || 0));
        formData.append("category_id", String(Number(form.category_id) || 0));
        formData.append("is_free", pricing === "Free Access" ? "1" : "0");
        formData.append("status", form.status);
        if (pricing === "Paid") formData.append("price", form.price || "0");
        formData.append("image", form.image);
        formData.append("_method", "PATCH");

        res = await api.post(`/events/${eventId}`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

      } else {
        const payload = {
          title: form.title,
          description: form.description,
          start_date: form.start_date,
          end_date: form.end_date,
          place: form.place,
          capacity: Number(form.capacity) || 0,
          category_id: Number(form.category_id) || 0,
          is_free: pricing === "Free Access",
          status: form.status,
          ...(pricing === "Paid" && { price: form.price || "0" }),
        };
        res = await api.patch(`/events/${eventId}`, payload);
      }

      if (res.data.success || res.status === 200)
        setSuccess("Événement mis à jour avec succès !");
      else setError("Échec de la mise à jour, vérifier les données");
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        setError(err.response?.data?.message || "Échec de la mise à jour");
      else setError("Une erreur inattendue est survenue");
    }
  };

  if (!authorized)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Vérification des droits administrateur...
      </div>
    );

  return (
    <div className="min-h-screen bg-[#F8F8FA]">
      <Header />
      <div className="pt-8 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <h1 className="text-center text-3xl font-bold mb-10">Edit Event</h1>

            {/* Title */}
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
                  className={`${inputBase} appearance-none pr-10 ${
                    !form.category_id ? "text-gray-400" : "text-black"
                  }`}
                  required
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-600 w-5 h-5 pointer-events-none" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelStyle}>Start date</label>
                <input
                  type="date"
                  name="start_date"
                  value={form.start_date}
                  onChange={handleChange}
                  className={inputBase}
                  required
                />
              </div>
              <div>
                <label className={labelStyle}>End date</label>
                <input
                  type="date"
                  name="end_date"
                  value={form.end_date}
                  onChange={handleChange}
                  className={inputBase}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelStyle}>Place</label>
                <input
                  type="text"
                  name="place"
                  value={form.place}
                  onChange={handleChange}
                  className={inputBase}
                  required
                />
              </div>
              <div>
                <label className={labelStyle}>Capacity</label>
                <input
                  type="number"
                  name="capacity"
                  value={form.capacity}
                  onChange={handleChange}
                  className={inputBase}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelStyle}>Pricing</label>
                <div className="relative">
                  <select
                    value={pricing}
                    onChange={(e) => {
                      setPricing(e.target.value);
                      setForm((prev) => ({
                        ...prev,
                        is_free: e.target.value === "Free Access",
                        price: e.target.value === "Free Access" ? "" : prev.price,
                      }));
                    }}
                    className={`${inputBase} appearance-none pr-10`}
                  >
                    <option value="Free Access">Free Access</option>
                    <option value="Paid">Paid</option>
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
                  disabled={pricing === "Free Access"}
                  className={`${inputBase} ${pricing === "Free Access" ? "bg-gray-50 border-none" : ""}`}
                />
              </div>
            </div>

            {/* Status */}
            <div>
              <label className={labelStyle}>Status</label>
              <div className="relative">
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className={`${inputBase} appearance-none pr-10`}
                >
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-600 w-5 h-5 pointer-events-none" />
              </div>
            </div>

            {/* Image */}
            <div className="pt-10">
              <h2 className="text-center text-3xl font-bold mb-10">Event Description</h2>
              <div className="mb-6">
                <label className={labelStyle}>Event Image</label>
                <div className="relative w-full h-56 bg-[#ECECEC] rounded-2xl flex flex-col items-center justify-center overflow-hidden border border-dashed border-gray-200">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                  />
                  {form.image_url ? (
                    <img
                      src={form.image_url}
                      alt={form.title || "Event Image"}
                      className="w-full h-full object-cover"
                      onError={() => setForm((prev) => ({ ...prev, image_url: "" }))}
                    />
                  ) : (
                    <p className="text-gray-400 text-sm">Click to upload an image</p>
                  )}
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

            <button
              type="submit"
              className="w-full bg-[#7848F4] hover:bg-[#6636e0] text-white font-medium py-4 rounded-xl transition-all shadow-sm"
            >
              Update Event
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
