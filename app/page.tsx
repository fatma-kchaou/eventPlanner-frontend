'use client';

import { useState, useEffect, useMemo } from 'react';
import Header from './Header';
import Footer from './Footer';
import Image from 'next/image';
import Link from 'next/link';

type Category = {
  id: number;
  name: string;
};

type Event = {
  id: number;
  title: string;
  start_date: string; 
  place: string;
  image?: string;
  is_free: boolean;
  category?: Category;
};

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  // filtres
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Any category');
  const [selectedWeekday, setSelectedWeekday] = useState('Weekdays');
  const [categories, setCategories] = useState<Category[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true); 
  async function loadEvents(currentPage = 1, append = false) {
    try {
      setLoading(true);
      const res = await fetch(`http://127.0.0.1:8000/api/events?page=${currentPage}&per_page=6`, { cache: 'no-store' });
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : json.data?.data ?? [];

      if (append) {
        setEvents((prev) => [...prev, ...data]);
      } else {
        setEvents(data);
      }

      if (data.length < 6) setHasMore(false);
    } catch (error) {
      console.error("Failed to fetch events:", error);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadEvents(1, false);
  }, []);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/categories", { cache: 'no-store' });
        const json = await res.json();
        const data = Array.isArray(json.data) ? json.data : json.data?.data ?? [];
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    }
    loadCategories();
  }, []);

  useEffect(() => {
    async function loadEvents() {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/events", { cache: 'no-store' });
        const json = await res.json();
        const data = Array.isArray(json.data) ? json.data : json.data?.data ?? [];
        setEvents(data);
      } catch (error) {
        console.error("Failed to fetch events:", error);
      } finally {
        setLoading(false);
      }
    }
    loadEvents();
  }, []);

  
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === 'Any category' ||
        (event.category && event.category.id === Number(selectedCategory));

      const eventDate = new Date(event.start_date);
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const eventDay = days[eventDate.getDay()];
      const matchesDay = selectedWeekday === 'Weekdays' || eventDay === selectedWeekday;

      return matchesSearch && matchesCategory && matchesDay;
    });
  }, [events, searchTerm, selectedCategory, selectedWeekday]);

  const formatEventDate = (dateString?: string) => {
    if (!dateString) return "Invalid date";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid date";

    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  };

  const getImageUrl = (path?: string) => {
    if (!path) return "/default-event.jpg";
    const cleanPath = path.replace(/^public\//, '');
    return `http://127.0.0.1:8000/storage/${cleanPath}`;
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F8FA]">
      <Header />

      <main className="flex-1">
        {/* HERO */}
        <div className="relative w-full flex justify-center mt-[10px]">
          <div className="w-full max-w-[1430px] px-4">
            <div className="relative w-full h-[300px] md:h-[596px] rounded-[10px] overflow-hidden">
              <Image
                src="/event3.jpg"
                alt="Hero image"
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <h1 className="w-full max-w-[800px] text-center font-bold text-4xl md:text-[64px] leading-tight text-white uppercase px-8 -mt-60">
                  Made for those Who do
                </h1>
              </div>
            </div>
          </div>
        </div>

        <section className="max-w-7xl mx-auto px-4 py-12 mt-[20px] md:mt-[70px]">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <h2 className="text-4xl font-bold text-black">
              Upcoming <span className="text-[#7848F4]">Events</span>
            </h2>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex items-center border border-gray-300 rounded-md overflow-hidden bg-white w-full sm:w-auto shadow-sm">
                <input
                  type="text"
                  placeholder="Search events..."
                  className="px-4 py-3 outline-none w-full sm:w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div className="px-4 py-3 bg-gray-50">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>

              <select
                className="px-4 py-3 border border-gray-300 rounded-md bg-white text-gray-700 w-full sm:w-auto outline-none focus:ring-2 focus:ring-[#7848F4]"
                value={selectedWeekday}
                onChange={(e) => setSelectedWeekday(e.target.value)}
              >
                <option>Weekdays</option>
                <option>Monday</option>
                <option>Tuesday</option>
                <option>Wednesday</option>
                <option>Thursday</option>
                <option>Friday</option>
                <option>Saturday</option>
                <option>Sunday</option>
              </select>

              <select
                className="px-4 py-3 border border-gray-300 rounded-md bg-white text-gray-700 w-full sm:w-auto outline-none focus:ring-2 focus:ring-[#7848F4]"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="Any category">Any category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 pb-12">
          {loading ? (
            <div className="text-center py-20 text-xl text-gray-500">Loading events...</div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredEvents.map((event) => (
                  <Link
                    key={event.id}
                    href={`/EventDetail?id=${event.id}`} 
                    className="group"
                  >
                    <article className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer">
                      <div className="relative h-56 w-full">
                        <Image
                          src={getImageUrl(event.image)}
                          alt={event.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          unoptimized
                        />
                        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[#7848F4] px-3 py-1 rounded text-[10px] font-bold uppercase shadow-sm">
                          {event.is_free ? "Free" : "Paid"}
                        </span>
                      </div>

                      <div className="p-6 flex flex-col flex-1">
                        <h3 className="text-lg font-bold text-black mb-2 line-clamp-2 h-14">{event.title}</h3>
                        <p className="text-sm font-semibold text-[#7848F4] mb-1">{formatEventDate(event.start_date)}</p>
                        <p className="text-sm text-[#7E7E7E] mt-auto">{event.place}</p>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>


              {filteredEvents.length === 0 && (
                <div className="text-center py-20 bg-white rounded-lg border-2 border-dashed border-gray-200">
                  <p className="text-gray-500 text-lg">No events match your search criteria.</p>
                  <button 
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedCategory('Any category');
                      setSelectedWeekday('Weekdays');
                    }}
                    className="mt-4 text-[#7848F4] font-medium hover:underline"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </>
          )}

          <div className="text-center mt-12">
            {hasMore ? (
              <button
                onClick={() => {
                  const nextPage = page + 1;
                  setPage(nextPage);
                  loadEvents(nextPage, true); 
                }}
                className="px-8 py-3 bg-[#7848F4] text-white font-medium rounded-md hover:bg-purple-700 transition-colors shadow-lg shadow-purple-200"
              >
                {loading ? "Loading..." : "Load more events"}
              </button>
            ) : (
              <p className="text-gray-500">No more events to load</p>
            )}
          </div>

        </section>
      </main>

      <Footer />
    </div>
  );
}
