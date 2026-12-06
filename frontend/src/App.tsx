
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
} from "react-router-dom";

import SeatSelection from "./pages/SeatSelection";
import MyBookings from "./pages/MyBookings";
import Admin from "./pages/Admin";

import { useEffect, useState } from "react";

import {
  Film,
  MapPin,
  Clock,
  Ticket,
  ArrowRight,
  Clapperboard,
  LoaderCircle,
} from "lucide-react";

import api from "./api/axios";

interface Theatre {
  id: number;
  name: string;
  location: string;
}

interface Show {
  id: number;
  movie_name: string;
  show_time: string;
  theatre_id: number;
}

function HomePage() {
  const navigate = useNavigate();

  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [shows, setShows] = useState<Show[]>([]);
  const [selectedTheatre, setSelectedTheatre] =
    useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [showsLoading, setShowsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTheatres = async () => {
      try {
        const response = await api.get("/theatres");
        setTheatres(response.data);

        if (response.data.length > 0) {
          setSelectedTheatre(response.data[0].id);
        }
      } catch {
        setError("Unable to load theatres. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchTheatres();
  }, []);

  useEffect(() => {
    if (!selectedTheatre) return;

    const fetchShows = async () => {
      setShowsLoading(true);

      try {
        const response = await api.get(
          `/theatres/${selectedTheatre}/shows`
        );
        setShows(response.data);
      } catch {
        setShows([]);
        setError("Unable to load shows.");
      } finally {
        setShowsLoading(false);
      }
    };

    fetchShows();
  }, [selectedTheatre]);

  const formatShowTime = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });

  return (
    <div className="min-h-screen bg-[#0b1020] text-white">
      {/* Navigation */}
      <nav className="border-b border-white/10 bg-[#0b1020]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-amber-400 p-2 text-black">
              <Film size={23} />
            </div>

            <span className="text-xl font-bold tracking-wide">
              Cine<span className="text-amber-400">Book</span>
            </span>
          </div>

          <div className="hidden items-center gap-8 text-sm text-gray-300 md:flex">
            <a href="#" className="text-amber-400">
              Home
            </a>

            <a href="#theatres" className="hover:text-amber-400">
              Theatres
            </a>

            <a href="#shows" className="hover:text-amber-400">
              Shows
            </a>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/admin")}
              className="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-gray-300 transition hover:border-amber-400 hover:text-amber-400"
            >
              Admin
            </button>

            <button
              onClick={() => navigate("/bookings")}
              className="flex items-center gap-2 rounded-lg border border-amber-400/50 px-4 py-2 text-sm font-medium text-amber-400 transition hover:bg-amber-400 hover:text-black"
            >
              <Ticket size={17} />
              My Bookings
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-amber-400">
              <Clapperboard size={15} />
              Your movie experience starts here
            </span>

            <h1 className="text-5xl font-bold leading-tight md:text-6xl">
              Your next
              <span className="block text-amber-400">
                big screen
              </span>
              experience awaits.
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-gray-400">
              Discover theatres, explore movie shows and reserve
              your favourite seats. Your perfect movie experience
              is just a booking away.
            </p>

            <a
              href="#theatres"
              className="mt-9 inline-flex items-center gap-3 rounded-lg bg-amber-400 px-7 py-3.5 font-semibold text-black transition hover:bg-amber-300"
            >
              Explore Theatres
              <ArrowRight size={19} />
            </a>
          </div>

          <div className="relative hidden md:block">
            <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#242b43] to-[#111729] p-10 shadow-2xl">
              <div className="flex justify-center">
                <div className="rounded-full border border-amber-400/30 bg-amber-400/10 p-8">
                  <Film size={90} className="text-amber-400" />
                </div>
              </div>

              <div className="mt-8 text-center">
                <p className="text-2xl font-bold">
                  Lights. Camera. Action.
                </p>

                <p className="mt-2 text-sm text-gray-400">
                  Make every movie moment count.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3 text-center">
                {["Discover", "Choose", "Enjoy"].map((item, index) => (
                  <div key={item} className="rounded-xl bg-white/5 p-3">
                    <p className="text-xs text-amber-400">
                      0{index + 1}
                    </p>

                    <p className="mt-1 text-sm font-medium">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Theatres */}
      <section id="theatres" className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-9">
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">
            Find your destination
          </p>

          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            Explore Theatres
          </h2>

          <p className="mt-3 text-gray-400">
            Choose a theatre and discover its upcoming shows.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center gap-3 py-12 text-gray-400">
            <LoaderCircle className="animate-spin" />
            Loading theatres...
          </div>
        ) : error && theatres.length === 0 ? (
          <p className="rounded-xl border border-red-400/20 bg-red-400/10 p-5 text-red-300">
            {error}
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {theatres.map((theatre) => (
              <button
                key={theatre.id}
                onClick={() => setSelectedTheatre(theatre.id)}
                className={`rounded-2xl border p-6 text-left transition ${
                  selectedTheatre === theatre.id
                    ? "border-amber-400 bg-amber-400/10"
                    : "border-white/10 bg-[#151c30] hover:border-white/30"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-amber-400/10 p-3 text-amber-400">
                    <Film size={25} />
                  </div>

                  {selectedTheatre === theatre.id && (
                    <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-black">
                      Selected
                    </span>
                  )}
                </div>

                <h3 className="mt-5 text-xl font-bold">
                  {theatre.name}
                </h3>

                <p className="mt-2 flex items-center gap-2 text-sm text-gray-400">
                  <MapPin size={16} className="text-amber-400" />
                  {theatre.location}
                </p>

                <p className="mt-5 flex items-center gap-2 text-sm font-medium text-amber-400">
                  View available shows <ArrowRight size={16} />
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Shows */}
      <section id="shows" className="border-t border-white/10 bg-[#101729]">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-9">
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">
              Pick your experience
            </p>

            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Available Shows
            </h2>

            <p className="mt-3 text-gray-400">
              {theatres.find((t) => t.id === selectedTheatre)?.name ??
                "Select a theatre"}{" "}
              · Choose your preferred show.
            </p>
          </div>

          {showsLoading ? (
            <div className="flex items-center gap-3 py-12 text-gray-400">
              <LoaderCircle className="animate-spin" />
              Loading shows...
            </div>
          ) : shows.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#151c30] p-8 text-center text-gray-400">
              No shows are currently available for this theatre.
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {shows.map((show) => (
                <div
                  key={show.id}
                  className="rounded-2xl border border-white/10 bg-[#151c30] p-6 transition hover:border-amber-400/50"
                >
                  <div className="flex items-center justify-between">
                    <div className="rounded-xl bg-amber-400/10 p-3 text-amber-400">
                      <Clapperboard size={24} />
                    </div>

                    <span className="rounded-full bg-green-400/10 px-3 py-1 text-xs font-semibold text-green-400">
                      Available
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold">
                    {show.movie_name}
                  </h3>

                  <p className="mt-3 flex items-center gap-2 text-sm text-gray-400">
                    <Clock size={16} className="text-amber-400" />
                    {formatShowTime(show.show_time)}
                  </p>

                  <button
                    onClick={() => navigate(`/shows/${show.id}/seats`)}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-5 py-3 font-semibold text-black transition hover:bg-amber-300"
                  >
                    Select Seats
                    <ArrowRight size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-7 text-center text-sm text-gray-500">
        © 2026 CineBook. Your movie experience, simplified.
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shows/:showId/seats" element={<SeatSelection />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
