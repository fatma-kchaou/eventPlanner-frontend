"use client";
import Header from "../Header";
import { useEffect, useState } from "react";
import { MoreVertical, Trash2, Edit3 } from "lucide-react";
import api from "../api/axios"; 
import axios from "axios";

interface Category {
  id: number;
  name: string;
}

export default function CategoriesListPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await api.get("/categories");
      setCategories(res.data.data.data);
    } catch {
      setError("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSave = async () => {
    if (!name.trim()) return;
    try {
      if (editingId) {
        await api.patch(`/categories/${editingId}`, { name });
      } else {
        await api.post("/categories", { name });
      }
      setName("");
      setEditingId(null);
      setIsModalOpen(false);
      fetchCategories();
    } catch {
      setError("Operation failed");
    }
  };

  const deleteCategory = async (id: number) => {
    if (!confirm("Delete this category?")) return;
    try {
      await api.delete(`/categories/${id}`);
      setOpenMenuId(null);
      fetchCategories();
    } catch {
      setError("Delete failed");
    }
  };

  const openEdit = (cat: Category) => {
    setName(cat.name);
    setEditingId(cat.id);
    setIsModalOpen(true);
    setOpenMenuId(null);
  };

  return (
    <div className="min-h-screen bg-[#F8F8FA] p-8">
      <Header />
      <br />
      <br />
      <h1 className="text-4xl font-bold text-[#7C3AED] mb-8">List of Categories</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-visible">
        <div className="p-6 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">Categories</h2>
          <button
            onClick={() => { setEditingId(null); setName(""); setIsModalOpen(true); }}
            className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-6 py-2.5 rounded-lg font-medium"
          >
            Create category
          </button>
        </div>

        {loading ? (
          <p className="p-6 text-gray-400">Loading...</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-[#F9FAFB] text-gray-400 text-xs uppercase">
                <th className="px-6 py-4 text-left">Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 text-sm font-medium text-gray-700">{cat.name}</td>
                  <td className="px-6 py-4 flex justify-end items-center gap-4 relative">
                    <button 
                      onClick={() => setOpenMenuId(openMenuId === cat.id ? null : cat.id)}
                      className="text-gray-300 hover:text-gray-600"
                    >
                      <MoreVertical size={18} />
                    </button>

                    {openMenuId === cat.id && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)}></div>
                        <div className="absolute right-10 top-10 w-32 bg-white border border-gray-100 rounded-lg shadow-lg z-20 py-1 text-left">
                          <button 
                            onClick={() => openEdit(cat)}
                            className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          <button 
                            onClick={() => deleteCategory(cat.id)}
                            className="w-full px-4 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {error && <p className="mt-4 text-red-500 font-medium">{error}</p>}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 ">
          <div className="bg-white rounded-2xl w-full max-w-md p-8 shadow-xl">
            <h2 className="text-2xl font-bold text-center mb-6">
              {editingId ? "Edit Category" : "Create Category"}
            </h2>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Category name"
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#7C3AED] outline-none"
            />
            <div className="flex gap-4 mt-8">
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex-1 border border-[#7C3AED] text-[#7C3AED] py-3 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 bg-[#7C3AED] text-white py-3 rounded-lg font-semibold hover:bg-[#6D28D9]"
              >
                {editingId ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
