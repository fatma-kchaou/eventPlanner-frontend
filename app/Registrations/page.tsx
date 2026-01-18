"use client";

import { useState, useEffect } from 'react';
import api from "../api/axios"; 
import Header from "../Header"; 
import { useRouter } from 'next/navigation';
import axios from 'axios';

interface EventData {
  title: string;
  start_date: string;
}

interface UserData {
  email?: string;
}

interface Registration {
  id: number;
  event: EventData;
  user?: UserData; 
  created_at: string;
}

interface UserProfile {
  role: "admin" | "user";
}

export default function Registrationspage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      
      if (!token) {
        router.push('/login');
        return;
      }

      try {
        // Récupérer le rôle de l'utilisateur
        const profileRes = await api.get<UserProfile>("/me");
        const isAdmin = profileRes.data.role === "admin";

        // Choisir la route selon le rôle
        const targetRoute = isAdmin ? "/registrations" : "/my-registrations";

        const response = await api.get(targetRoute);
        const data = Array.isArray(response.data) ? response.data : response.data.data;

        setRegistrations(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        let errorMessage = "Échec du chargement des inscriptions.";
        if (axios.isAxiosError(err)) {
          if (err.response?.status === 403) errorMessage = "Accès restreint : permissions insuffisantes.";
          else if (err.response?.status === 401) {
            router.push('/login');
            return;
          }
        }
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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
    <div className="p-8 bg-[#F8F8FA] min-h-screen font-sans text-black">
      <Header />
      <div className="max-w-7xl mx-auto mt-8">
        <h1 className="text-4xl font-bold text-[#7C5DFF] mb-8">Mes Inscriptions</h1>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-20 text-center flex flex-col items-center">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-[#7C5DFF] mb-4"></div>
              <p>Chargement des données...</p>
            </div>
          ) : error ? (
            <div className="p-20 text-center text-red-500">
              <p className="font-bold text-lg">{error}</p>
              <p className="text-sm mt-2 text-gray-400">Vérifiez vos droits accès ou contactez admin.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 text-gray-400 text-xs uppercase">
                    <th className="px-6 py-4">Événement</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Date inscription</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {registrations.length > 0 ? (
                    registrations.map((reg) => (
                      <tr key={reg.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-5 text-sm font-bold text-gray-900">
                          {reg.event?.title || "Événement inconnu"}
                        </td>
                        <td className="px-6 py-5 text-sm text-gray-600">
                          {reg.user?.email || "Email non disponible"}
                        </td>
                        <td className="px-6 py-5 text-sm text-gray-500">
                          {formatDate(reg.created_at)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="px-6 py-10 text-center text-gray-500">
                        Aucune inscription trouvée.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
