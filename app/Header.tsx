"use client";

import { useEffect, useState, useRef } from "react";
import axios from "axios";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation"; 
import { LogOut } from "lucide-react";

interface User {
  name: string;
  email: string;
  role: "admin" | "user";
  profile_image?: string | null;
}

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getImageUrl = (path: string | null | undefined) => {
    if (!path) return "/image.png"; 
    if (path.startsWith('http')) return path;
    const cleanPath = path.replace(/^public\//, '');
    return `http://127.0.0.1:8000/storage/${cleanPath}`;
  };

  const fetchUser = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await axios.get("http://localhost:8000/api/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
    } catch (err) {
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
    window.addEventListener("storage", fetchUser);
    return () => window.removeEventListener("storage", fetchUser);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    window.location.href = "/login";
  };

  const navLinkStyle = (path: string) => 
    `relative py-2 font-normal text-[16px] transition duration-200 ${
      pathname === path ? "font-semibold text-black-600" : " font-bold text-blac hover:text-black"
    }`;
    
  return (
    <header className="flex items-center justify-between px-10 py-5 bg-[#F8F8FA] border-b border-gray-100 relative z-50">
      <Link href="/" className="font-inter font-bold text-[32px] leading-[100%] hover:opacity-80 transition">
        Event <span className="text-[#7C5DFF]">Planner</span>
      </Link>

      <nav className="flex items-center">
        {!loading && user ? (
          <div className="flex items-center space-x-10">
            {/* NAVIGATION LINKS */}
            <div className="flex items-center space-x-8">
              {user.role === "admin" && (
                <>
                  <Link href="/CategoriesList" className={navLinkStyle("/CategoriesList")}>

                    Categories

                    {pathname === "/CategoriesList" && <div className="absolute bottom-[-4px] left-0 w-full h-[2.5px] bg-[#7C5DFF] rounded-full" />}

                  </Link>

                  <Link href="/EventList" className={navLinkStyle("/EventList")}>

                    Events

                    {pathname === "/EventList" && <div className="absolute bottom-[-4px] left-0 w-full h-[2.5px] bg-[#7C5DFF] rounded-full" />}

                  </Link>
                </>
              )}

              {user.role === "user" && (
                <Link href="/Registrations" className={navLinkStyle("/Registrations")}>
                  My Registrations
                  {pathname === "/Registrations" && <div className="absolute bottom-[-22px] left-0 w-full h-[2.5px] bg-[#7C5DFF] rounded-t-full" />}
                </Link>
              )}
            </div>

            {/* PROFILE SECTION */}
            <div className="relative border-l pl-8 border-gray-200" ref={dropdownRef}>
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center space-x-3 focus:outline-none group"
              >
                <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-50 ring-1 ring-gray-100">
                  <Image
                    src={getImageUrl(user.profile_image)}
                    alt="Profile"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="flex flex-col text-left">
                  <span className="font-semibold text-[14px] text-[#344054] leading-tight">{user.name}</span>
                  <span className="text-[12px] text-gray-400">{user.email}</span>
                </div>
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-3 w-[260px] bg-white rounded-xl shadow-xl border border-gray-200 py-1 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  
                  <div className="px-4 py-4 border-b border-gray-100 flex items-center space-x-3">
                    <div className="relative w-12 h-12">
                      <div className="relative w-full h-full rounded-full overflow-hidden ring-1 ring-gray-100">
                        <Image 
                          src={getImageUrl(user.profile_image)} 
                          alt="Avatar" 
                          fill 
                          className="object-cover" 
                          unoptimized 
                        />
                      </div>
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#12B76A] border-[2.5px] border-white rounded-full"></span>
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <span className="font-bold text-[15px] text-[#101828] truncate">{user.name}</span>
                      <span className="text-[13px] text-[#475467] truncate">{user.email}</span>
                    </div>
                  </div>

                  {/* Links Section */}
                  <div className="py-1">
                    <Link 
                      href="/profile" 
                      className="block px-4 py-3 text-[14px] font-medium text-[#344054] hover:bg-gray-50 transition-colors"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      View profile
                    </Link>
                    <Link 
                      href={user.role === "admin" ? "/RegistrationsList" : "/Registrations"} 
                      className="block px-4 py-3 text-[14px] font-medium text-[#344054] hover:bg-gray-50 transition-colors"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      Registrations
                    </Link>
                    {user.role === "admin" && (
                      <Link 
                        href="/Dashboard" 
                        className="block px-4 py-3 text-[14px] font-medium text-[#344054] hover:bg-gray-50 transition-colors"
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        Dashboard
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-gray-100 mt-1">
                    <button 
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-[14px] font-medium text-[#344054] hover:bg-red-50 hover:text-red-600 transition-colors flex items-center"
                    >
                      Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : !loading ? (
          <div className="flex items-center space-x-4">
            <Link href="/login" className="text-gray-600 hover:text-[#7C5DFF] font-semibold px-4 py-2 transition">
              Login
            </Link>
            <Link href="/signup" className="bg-[#7C5DFF] text-white font-semibold py-2.5 px-6 rounded-xl shadow-sm hover:bg-[#6a4de0] transition-all">
              Signup
            </Link>
          </div>
        ) : (
          <div className="h-10 w-32 bg-gray-50 animate-pulse rounded-lg border border-gray-100"></div>
        )}
      </nav>
    </header>
  );
}