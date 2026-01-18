"use client";
import Header from "../Header";
import React, { useEffect, useState } from "react";
import { MoreVertical } from "lucide-react";
import Link from "next/link";
import api from "../api/axios";

interface Event {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
  price: string;
  capacity: number;
  place: string;
}

export default function EventListPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await api.get("/events");
      const eventsArray: Event[] = Array.isArray(res.data.data) ? res.data.data : res.data.data.data;
      setEvents(eventsArray || []);
    } catch (err) {
      setError("Failed to load events");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleArchive = async (id: number) => {
    try {
      setLoading(true);
      const res = await api.put(`/events/${id}/archive`);
      if (res.data.success) {
        setEvents(events.filter(event => event.id !== id));
        setOpenMenuId(null); 
      }
    } catch (err) {
      console.error("Failed to archive event", err);
      setError("Failed to archive event");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-gray-700">Loading events...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;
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
    <div className="min-h-screen bg-[#F8F8FA] p-8">
      <Header />
      <br />
      <br />
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-[#7C3AED] mb-8">List of Events</h1>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 flex justify-between items-center border-b border-gray-50">
            <h2 className="text-xl font-semibold text-gray-800">Events</h2>
            <Link
              href="/CreateEvent"
              className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              Create event
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#FBFBFE] text-gray-400 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-medium">Event name</th>
                  <th className="px-6 py-4 font-medium">Start date</th>
                  <th className="px-6 py-4 font-medium">End Date</th>
                  <th className="px-6 py-4 font-medium">Pricing</th>
                  <th className="px-6 py-4 font-medium">Capacity</th>
                  <th className="px-6 py-4 font-medium">Place</th>
                  <th className="px-6 py-4 font-medium w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {events.map((event) => (
                  <tr key={event.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-5 text-sm font-bold text-gray-700">{event.title}</td>
                    <td className="px-6 py-5 text-sm text-gray-500">{formatDate(event.start_date)}</td>
                    <td className="px-6 py-5 text-sm text-gray-500">{formatDate(event.end_date)}</td>
                    <td className="px-6 py-5 text-sm text-gray-500">{event.price} DT</td>
                    <td className="px-6 py-5 text-sm text-gray-500">{event.capacity}</td>
                    <td className="px-6 py-5 text-sm text-gray-500">{event.place}</td>
                    <td className="px-6 py-5 text-right relative">
                      <button
                        onClick={() => setOpenMenuId(openMenuId === event.id ? null : event.id)}
                        className="p-1 rounded-full hover:bg-gray-200 text-gray-400 transition-colors"
                      >
                        <MoreVertical size={18} />
                      </button>

                      {openMenuId === event.id && (
                        <div className="absolute right-6 top-12 w-32 bg-white rounded-lg shadow-xl border border-gray-100 z-10 py-1">
                          <Link
                            href={{
                              pathname: "/EditEvent",
                              query: { id: event.id },
                            }}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            Edit
                          </Link>

                          <button
                            onClick={() => handleArchive(event.id)}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            Archive
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
