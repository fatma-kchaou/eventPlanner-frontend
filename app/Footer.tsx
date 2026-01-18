import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#10107B] text-white py-8 mt-12">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-6">
            Event <span className="text-[#7848F4]">Planner</span>
          </h1>
          <div className="flex justify-center mb-8 px-4">
            <input
              type="email"
              placeholder="Enter your email"
              className="bg-white w-[200px] px-4 py-3 rounded-md border placeholder-[#687C94] focus:outline-none"
            />
            <div className="w-[10px]"></div>
            <Link href="/signup">
              <button className="bg-[#7848F4] px-6 py-3 text-white font-normal rounded-md hover:bg-purple-600 transition">
                Subscribe
              </button>
            </Link>
          </div>
        </div>

    
        <div className="mb-6 flex justify-center gap-6 ">
          <a href="#" className="hover:underline">Home</a>
          <a href="/signup" className="hover:underline">Sign UP</a>
          <a href="/login " className="hover:underline">Sign in</a>
        </div>

      
        <div className="border-t border-white pt-4 text-sm">
          Non Copyrighted © 2025 Event Planner
        </div>
      </div>
    </footer>
  );
}
