"use client";
import Header from "../Header";
import React, { useState, useEffect } from "react";
import { 
  Calendar, 
  Tag, 
  Users, 
  TicketCheck, 
  ArrowUpRight,
  PlusCircle,
  MoreVertical
} from "lucide-react";
import api from "../api/axios";
import { useRouter } from "next/navigation";

interface EventItem {
  id: number;
  title: string;
  start_date: string;
  status: string;
  price: string | number;
  is_free: boolean;
}

interface DashboardData {
  stats: {
    events_count: number;
    categories_count: number;
    registrations_count: number;
    users_count: number;
  };
  recent_events: EventItem[];
}

interface StatCardProps {
  title: string;
  value: number | undefined;
  icon: React.ReactNode;
  color: string;
  loading: boolean;
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchDashboardData = async (): Promise<void> => {
    try {
      setLoading(true);
      const response = await api.get<DashboardData>("/dashboard");
      setData(response.data);
    } catch {
      setData({
        stats: { events_count: 0, categories_count: 0, registrations_count: 0, users_count: 0 },
        recent_events: []
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-[#FBFBFF]">
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Admin Control Panel</h1>
          <button 
            onClick={() => router.push("/CreateEvent")}
            className="bg-[#7848F4] text-white px-6 py-3 rounded-2xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <PlusCircle size={20} />
            Create Event
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard title="Total Events" value={data?.stats.events_count} loading={loading} icon={<Calendar className="text-[#7848F4]" />} color="bg-purple-50" />
          <StatCard title="Registrations" value={data?.stats.registrations_count} loading={loading} icon={<TicketCheck className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Total Users" value={data?.stats.users_count} loading={loading} icon={<Users className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Categories" value={data?.stats.categories_count} loading={loading} icon={<Tag className="text-orange-600" />} color="bg-orange-50" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-8">Recent Activity</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-gray-400 text-[10px] font-black uppercase tracking-widest border-b border-gray-50">
                    <th className="pb-5 px-2">Event Title</th>
                    <th className="pb-5 px-2">Date</th>
                    <th className="pb-5 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? <TableSkeleton /> : data?.recent_events.map((event) => (
                    <tr key={event.id} className="group hover:bg-gray-50/50 transition-colors">
                      <td className="py-5 px-2 font-bold text-gray-900">{event.title}</td>
                      <td className="py-5 px-2 text-sm text-gray-500">{new Date(event.start_date).toISOString().split("T")[0]}</td>
                      <td className="py-5 px-2 text-right">
                        <button className="text-gray-300 hover:text-[#7848F4]"><MoreVertical size={20} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-[#1A1D1F] p-8 rounded-[2.5rem] text-white shadow-xl flex flex-col justify-between min-h-[300px]">
             <div>
               <div className="bg-[#7848F4] w-12 h-12 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-purple-900/20">
                 <ArrowUpRight className="text-white" size={24} />
               </div>
               <h3 className="text-xl font-bold mb-3">Admin Insight</h3>
               <p className="text-gray-400 text-sm leading-relaxed">
                 Dashboard accessible sans authentification.
               </p>
             </div>
             <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-white hover:bg-white/10">
               Security Logs
             </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon, color, loading }: StatCardProps) {
  return (
    <div className="bg-[#F8F8FA] p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-5">
      <div className={`${color} w-14 h-14 rounded-2xl flex items-center justify-center`}>{icon}</div>
      <div className="flex flex-col">
        <span className="text-gray-400 text-[10px] font-black uppercase tracking-[0.1em]">{title}</span>
        {loading ? <div className="h-7 w-12 bg-gray-100 animate-pulse rounded-md mt-1" /> : <span className="text-2xl font-black text-gray-900">{value ?? 0}</span>}
      </div>
    </div>
  );
}

function TableSkeleton() {
  return (
    <>
      {[1, 2, 3].map((i) => (
        <tr key={i}>
          <td className="py-5 px-2"><div className="h-4 w-32 bg-gray-100 animate-pulse rounded" /></td>
          <td className="py-5 px-2"><div className="h-4 w-16 bg-gray-100 animate-pulse rounded" /></td>
          <td className="py-5 px-2 text-right"><div className="h-4 w-4 bg-gray-100 animate-pulse rounded ml-auto" /></td>
        </tr>
      ))}
    </>
  );
}
