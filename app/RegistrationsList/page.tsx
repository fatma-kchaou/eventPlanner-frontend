"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../Header";

const API_BASE_URL = "http://127.0.0.1:8000";

interface EventData {
  title: string;
  start_date: string;
}

interface UserData {
  email: string;
}

interface Registration {
  id: number;
  event: EventData;
  user: UserData;
  created_at: string;
}

interface LaravelResponse {
  success?: boolean;
  data?: {
    data?: Registration[];
  } | Registration[];
  message?: string;
}

export default function RegistrationsListPage() {
  const router = useRouter();

  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRegistrations = async () => {
      const token = localStorage.getItem("jwt_token") || localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/registrations`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          if (response.status === 403) {
            throw new Error("Access denied: Admin only.");
          }
          throw new Error("Failed to load registrations.");
        }

        const json: LaravelResponse = await response.json();

        if (Array.isArray(json?.data)) {
          setRegistrations(json.data);
        } else if (Array.isArray(json?.data?.data)) {
          setRegistrations(json.data.data);
        } else {
          setRegistrations([]);
        }
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Unknown error occurred.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchRegistrations();
  }, [router]);

 const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      month: 'short',   
      day: 'numeric',   
      year: 'numeric',  
      hour: 'numeric',  
      hour12: true      
    });
  };



  return (
    <div className="p-8 bg-[#F8F8FA] min-h-screen font-sans">
      <Header />

      <div className="max-w-7xl mx-auto mt-8">
        <h1 className="text-4xl font-bold text-[#7848F4] mb-8">
          List of registrations 
        </h1>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-20 text-center text-gray-500">Loading...</div>
          ) : error ? (
            <div className="p-20 text-center text-red-500">{error}</div>
          ) : registrations.length === 0 ? (
            <div className="p-20 text-center text-gray-500">
              No registrations found.
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-400 text-xs uppercase">
                  <th className="px-6 py-4">Event title</th>
                  <th className="px-6 py-4">Start date</th>
                  <th className="px-6 py-4">User s email</th>

                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {registrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-gray-50">
                    <td className="px-6 py-5 text-sm font-bold">
                      {reg.event?.title ?? "—"}
                    </td>
                    <td className="px-6 py-5 text-sm text-gray-400">
                      {formatDate(reg.event?.start_date ?? "")}
                    </td>


                    <td className="px-6 py-5 text-sm text-gray-400">{reg.user?.email ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
