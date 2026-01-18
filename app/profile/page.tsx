"use client";

import { useEffect, useState } from "react";
import api from "../api/axios";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";

interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
  profile_image?: string | null;
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    profile_image: null as File | null,
    preview: null as string | null,
  });

  const router = useRouter();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await api.get<User>("/me");
        setUser(response.data);
      } catch (err: unknown) {
        if ((err as AxiosError).response?.status === 401) {
          localStorage.removeItem("token");
          router.push("/login");
        }
        console.error("Erreur d'accès au profil", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#F8F8FA]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-[#7C5DFF]"></div>
      </div>
    );
  }

  if (!user) return null;

  const openEditModal = () => {
    setFormData({
      name: user.name,
      email: user.email,
      profile_image: null,
      preview: user.profile_image
        ? `http://127.0.0.1:8000/storage/${user.profile_image.replace(/^public\//, "")}`
        : null,
    });
    setIsEditOpen(true);
  };

  const closeEditModal = () => {
    if (formData.preview && formData.profile_image) {
      URL.revokeObjectURL(formData.preview); 
    }
    setFormData({
      name: "",
      email: "",
      profile_image: null,
      preview: null,
    });
    setIsEditOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return;

    const data = new FormData();
    data.append("name", formData.name);
    data.append("email", formData.email);
    if (formData.profile_image) data.append("profile_image", formData.profile_image);

    try {
      const res = await api.post("/update-profile", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setUser((prev) => ({
        ...prev!,
        name: formData.name,
        email: formData.email,
        profile_image: formData.profile_image
          ? `local_preview_${Date.now()}` 
          : prev?.profile_image,
      }));

      if (formData.profile_image) {
        const localPreview = URL.createObjectURL(formData.profile_image);
        setFormData((prev) => ({ ...prev, preview: localPreview }));
      }

      closeEditModal();
    } catch (err) {
      console.error("Erreur lors de la mise à jour du profil", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8FA] py-12 px-6">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="h-32 bg-[#7C5DFF]" />
        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-12 mb-6">
            <div className="w-24 h-24 relative rounded-full overflow-hidden border border-gray-300">
              {formData.preview ? (
                <Image
                  src={formData.preview}
                  alt="Preview"
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : user.profile_image ? (
                <Image
                  src={`http://127.0.0.1:8000/storage/${user.profile_image.replace(/^public\//, "")}`}
                  alt="Profile"
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : null}
            </div>
            <button
              onClick={openEditModal}
              className="bg-gray-50 hover:bg-gray-100 text-gray-700 px-5 py-2 rounded-lg text-sm font-semibold transition border border-gray-200"
            >
              Edit Profile
            </button>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
            <p className="text-gray-500 font-medium">{user.email}</p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase">Role</p>
              <p className="text-lg font-semibold text-gray-700 capitalize">{user.role}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase">Status</p>
              <p className="text-lg font-semibold text-green-600">Active Account</p>
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            <Link
              href={user.role === "admin" ? "/EventList" : "/Registrations"}
              className="flex-1 bg-[#7C5DFF] text-white text-center py-3 rounded-xl font-bold hover:bg-[#6a4de0] transition shadow-lg shadow-purple-100"
            >
              User Space
            </Link>
          </div>
        </div>
      </div>

      {/* Modal Edit */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative">
            <h2 className="text-xl font-bold mb-4">Edit Profile</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-[#7C5DFF]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-[#7C5DFF]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Profile Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    if (formData.preview && formData.profile_image) {
                      URL.revokeObjectURL(formData.preview); // libérer l'ancienne URL
                    }
                    setFormData({
                      ...formData,
                      profile_image: file,
                      preview: file ? URL.createObjectURL(file) : formData.preview,
                    });
                  }}
                />
                {formData.preview && (
                  <div className="mt-2 w-24 h-24 relative rounded-full overflow-hidden border border-gray-300">
                    <Image
                      src={formData.preview}
                      alt="Preview"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#7C5DFF] text-white hover:bg-[#6a4de0]"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
