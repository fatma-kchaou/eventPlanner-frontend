"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/app/Header";
import Footer from "@/app/Footer";
import Image from "next/image";
import Link from "next/link";

const API_BASE_URL = "http://127.0.0.1:8000";

interface Category {
  id: number;
  name: string;
}

interface Event {
  id: number | string;
  title: string;
  description: string;
  place: string;
  image?: string | null;
  start_date: string;
  end_date: string;
  is_free: boolean;
  capacity?: number;
  booked?: number;
  weekdays_hour?: string;
  sunday_hour?: string;
  registered_users?: number[];
  category?: Category;
}

export default function EventDetailPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();

  const [event, setEvent] = useState<Event | null>(null);
  const [otherEvents, setOtherEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userId =
    typeof window !== "undefined"
      ? Number(localStorage.getItem("user_id"))
      : 0;

  const formatEventDate = (dateString?: string) => {
    if (!dateString) return "Saturday, March 18, 9:30 PM";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Saturday, March 18, 9:30 PM";
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  };

  const formatHourRange = (start: string, end: string) => {
    if (!start || !end) return "7PM - 10PM";
    const options: Intl.DateTimeFormatOptions = { hour: 'numeric', hour12: true };
    const startHour = new Date(start).toLocaleTimeString([], options);
    const endHour = new Date(end).toLocaleTimeString([], options);
    return `${startHour} - ${endHour}`;
  };

  const getImageUrl = (path?: string | null) => {
    if (!path) return "/event3.jpg";
    return `${API_BASE_URL}/storage/${path.replace(/^public\//, "")}`;
  };

  useEffect(() => {
    if (!id) return;
    async function fetchData() {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/events/${id}`);
        const json = await res.json();
        setEvent({
          ...json.data,
          booked: json.data.booked ?? 0,
          registered_users: json.data.registered_users ?? [],
        });

        const resOthers = await fetch(`${API_BASE_URL}/api/events`);
        const jsonOthers = await resOthers.json();
        const list = Array.isArray(jsonOthers.data)
          ? jsonOthers.data
          : jsonOthers.data?.data ?? [];
        setOtherEvents(
          list.filter((e: Event) => String(e.id) !== String(id)).slice(0, 6)
        );
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const handleBooking = async () => {
    if (!id || isSubmitting) return;

    const token = localStorage.getItem("jwt_token") || localStorage.getItem("token");
    if (!token) {
      alert("Please log in to book this event.");
      router.push("/login");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/events/${id}/register`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        alert("Booking successful!");
        setIsModalOpen(false);

        setEvent((prev) =>
          prev
            ? {
                ...prev,
                booked: data.booked,
                registered_users: [...(prev.registered_users ?? []), userId],
              }
            : prev
        );
      } else {
        const errorData = await response.json();
        alert(errorData.message || "You can't book this event");
      }
    } catch (error) {
      alert("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center">Loading...</div>
    );

  if (!event)
    return (
      <div className="h-screen flex items-center justify-center">
        Event not found.
      </div>
    );

  const capacity = event.capacity ?? 0;
  const booked = event.booked ?? 0;
  const registeredUsers = event.registered_users ?? [];
  const remainingSeats = capacity - booked;
  const hasAlreadyBooked = registeredUsers.includes(userId);
  const canBook = remainingSeats > 0 && !hasAlreadyBooked;

  return (
    <div className="flex flex-col min-h-screen font-sans">
      <Header />

      <main className="flex-1">
=        <section className="relative h-[595px] left-[80px] w-[1360px] rounded-[10px]">
          <Image
            src={getImageUrl(event.image)}
            alt={event.title}
            fill
            className="object-cover bg-[#131315]"
            priority
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />

          <div className="absolute inset-0 max-w-7xl mx-auto px-6 flex flex-col justify-center text-white">
            <Link
              href="/"
              className="mb-36 w-fit bg-[#7848F4] px-4 py-1.5 rounded-md text-[16px] flex items-center h-12 w-28"
            >
              <span className="mr-1 text-[26px]">‹</span>Back
            </Link>
            <h1 className="text-[64px] md:text-6xl font-black mb-6 tracking-tight">
              {event.title}
            </h1>
            <p className="text-[36px] font-semibold mb-6 opacity-90">{event.place}</p>
            <p className="text-[16px] mb-6 opacity-90 max-w-2xl">{event.description}</p>

            <button
              onClick={() => setIsModalOpen(true)}
              className={`w-fit px-12 py-3 rounded-md text-sm mb-20 transition-all ${
                canBook
                  ? "bg-[#7848F4] hover:bg-purple-700 text-white"
                  : "bg-gray-300 text-gray-600 cursor-not-allowed"
              }`}
              disabled={!canBook}
            >
              {canBook
                ? "Book now"
                : remainingSeats === 0
                ? "Full"
                : "Already Booked"}
            </button>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-16">
          <div className="md:col-span-2">
            <h2 className="text-[24px] font-bold mb-10 text-black">Description</h2>
            <div className="text-gray-400 text-sm leading-relaxed space-y-4">
              {event.description}
            </div>
          </div>

          <div className="space-y-12">
            <div>
              <h2 className="text-[24px] font-bold mb-10 text-black">Hours</h2>
              <div className="space-y-3 text-sm font-bold">
                <p className="flex justify-between md:justify-start gap-4">
                  <span className="text-gray-400">Weekdays hour:</span>
                  <span className="text-[#7848F4]">
                    {event.weekdays_hour || formatHourRange(event.start_date, event.end_date)}
                  </span>
                </p>
                <p className="flex justify-between md:justify-start gap-4">
                  <span className="text-gray-400">Sunday hour:</span>
                  <span className="text-[#7848F4]">
                    {event.sunday_hour || formatHourRange(event.start_date, event.end_date)}
                  </span>
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-[24px] font-bold mb-10 text-black">Capacity</h2>
              <p className="flex justify-between md:justify-start gap-4 text-sm font-bold">
                <span className="text-gray-400">Seats number:</span>
                <span className="text-[#7848F4]">{remainingSeats} persons</span>
              </p>
            </div>
          </div>
        </section>

=        <div className="w-full bg-[#F2F2F2]">
          <section className="max-w-7xl mx-auto px-9 py-20">
            <h2 className="text-3xl font-bold mb-10 text-black">
              Other events you may like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {otherEvents.map((item) => (
                <Link key={item.id} href={`/EventDetail?id=${item.id}`} className="group">
                  <article className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 h-full">
                    <div className="relative h-56 w-full">
                      <Image
                        src={getImageUrl(item.image)}
                        alt={item.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        unoptimized
                      />
                      <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[#7848F4] px-3 py-1 rounded text-[10px] font-bold uppercase">
                        {item.is_free ? "Free" : "Paid"}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg mb-1 line-clamp-2 h-14 group-hover:text-[#7848F4]">
                        {item.title}
                      </h3>
                      <p className="text-sm mb-1 text-[#7848F4]">{formatEventDate(item.start_date)}</p>
                      <p className="text-sm text-[#7E7E7E]">{item.place}</p>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <Footer />
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#131315]/70">
          <div className="bg-white rounded-2xl p-8 w-full max-w-sm text-center">
            <h2 className="text-2xl font-black text-black mb-8">Book Event</h2>
            <div className="flex gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-3 text-sm font-bold border border-[#7848F4] rounded-lg text-[#7848F4]"
              >
                Cancel
              </button>
              <button
                onClick={handleBooking}
                className="flex-1 py-3 bg-[#7848F4] text-white text-sm font-bold rounded-lg"
                disabled={isSubmitting || !canBook}
              >
                {isSubmitting ? "..." : canBook ? "Book now" : "Cannot Book"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
