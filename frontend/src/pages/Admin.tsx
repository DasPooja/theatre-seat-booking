
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Film,
  CalendarClock,
  MapPin,
  PlusCircle,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";
import api from "../api/axios";

interface Theatre {
  id: number;
  name: string;
  location: string;
}

interface CreatedShow {
  id: number;
  theatre_id: number;
  movie_name: string;
  show_time: string;
}

function getLocalDateTimeString() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function Admin() {
  const navigate = useNavigate();

  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [theatreId, setTheatreId] = useState("");
  const [movieName, setMovieName] = useState("");
  const [showTime, setShowTime] = useState("");

  const [loadingTheatres, setLoadingTheatres] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<CreatedShow | null>(null);

  useEffect(() => {
    const fetchTheatres = async () => {
      try {
        const response = await api.get<Theatre[]>("/theatres");
        setTheatres(response.data);

        if (response.data.length > 0) {
          setTheatreId(String(response.data[0].id));
        }
      } catch {
        setError("Unable to load theatres. Please refresh the page.");
      } finally {
        setLoadingTheatres(false);
      }
    };

    fetchTheatres();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess(null);

    if (!theatreId) {
      setError("Please select a theatre.");
      return;
    }

    if (!movieName.trim()) {
      setError("Please enter a movie name.");
      return;
    }

    if (!showTime) {
      setError("Please select a show date and time.");
      return;
    }

    if (new Date(showTime).getTime() <= Date.now()) {
      setError("Show date and time must be in the future.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post<CreatedShow>("/admin/shows", {
        theatre_id: Number(theatreId),
        movie_name: movieName.trim(),
        // Keep this as a local datetime string without adding a UTC offset.
        show_time: showTime,
      });

      setSuccess(response.data);
      setMovieName("");
      setShowTime("");
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Unable to create show. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTheatre = theatres.find(
    (theatre) => theatre.id === Number(theatreId)
  );

  return (
    <div className="min-h-screen bg-[#0b1120] text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#111a2e]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm text-gray-300 transition hover:text-[#d6b46a]"
          >
            <ArrowLeft size={18} />
            Back to home
          </button>

          <div className="flex items-center gap-2">
            <Film size={23} className="text-[#d6b46a]" />
            <span className="text-xl font-bold tracking-wide">
              Cine<span className="text-[#d6b46a]">Book</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-12">
        <div className="mb-9">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#d6b46a]">
            Administration
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Create a New Show
          </h1>

          <p className="mt-3 text-gray-400">
            Add a movie show to a theatre. Seat availability will be
            generated automatically.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-white/10 bg-[#111a2e] p-6 sm:p-8"
        >
          {/* Theatre */}
          <div>
            <label
              htmlFor="theatre"
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Select Theatre
            </label>

            <div className="relative">
              <MapPin
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#d6b46a]"
              />

              <select
                id="theatre"
                value={theatreId}
                onChange={(e) => setTheatreId(e.target.value)}
                disabled={loadingTheatres || theatres.length === 0}
                className="w-full appearance-none rounded-xl border border-white/10 bg-[#0b1120] py-3.5 pl-12 pr-4 text-white outline-none focus:border-[#d6b46a] disabled:opacity-50"
              >
                {loadingTheatres ? (
                  <option value="">Loading theatres...</option>
                ) : theatres.length === 0 ? (
                  <option value="">No theatres available</option>
                ) : (
                  theatres.map((theatre) => (
                    <option key={theatre.id} value={theatre.id}>
                      {theatre.name} — {theatre.location}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Movie name */}
          <div>
            <label
              htmlFor="movieName"
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Movie Name
            </label>

            <div className="relative">
              <Film
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#d6b46a]"
              />

              <input
                id="movieName"
                type="text"
                value={movieName}
                onChange={(e) => setMovieName(e.target.value)}
                placeholder="Enter movie name"
                maxLength={150}
                className="w-full rounded-xl border border-white/10 bg-[#0b1120] py-3.5 pl-12 pr-4 text-white outline-none placeholder:text-gray-500 focus:border-[#d6b46a]"
              />
            </div>
          </div>

          {/* Date and time */}
          <div>
            <label
              htmlFor="showTime"
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Show Date & Time
            </label>

            <div className="relative">
              <CalendarClock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#d6b46a]"
              />

              <input
                id="showTime"
                type="datetime-local"
                value={showTime}
                min={getLocalDateTimeString()}
                onChange={(e) => setShowTime(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0b1120] py-3.5 pl-12 pr-4 text-white outline-none [color-scheme:dark] focus:border-[#d6b46a]"
              />
            </div>
          </div>

          {/* Selected theatre preview */}
          {selectedTheatre && (
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-wider text-gray-500">
                Selected theatre
              </p>

              <p className="mt-1 font-semibold">
                {selectedTheatre.name}
              </p>

              <p className="mt-1 text-sm text-gray-400">
                {selectedTheatre.location}
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4">
              <div className="flex items-center gap-2 font-semibold text-green-400">
                <CheckCircle2 size={19} />
                Show created successfully!
              </div>

              <div className="mt-3 space-y-1 text-sm text-gray-300">
                <p>Show ID: #{success.id}</p>
                <p>Movie: {success.movie_name}</p>
                <p>
                  Show time:{" "}
                  {new Date(success.show_time).toLocaleString("en-IN")}
                </p>
                <p className="text-green-400">
                  Seat inventory has been generated for this show.
                </p>
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || loadingTheatres || theatres.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d6b46a] px-6 py-3.5 font-semibold text-[#111827] transition hover:bg-[#e7c982] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <LoaderCircle size={19} className="animate-spin" />
                Creating Show...
              </>
            ) : (
              <>
                <PlusCircle size={19} />
                Create Show
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}

export default Admin;
