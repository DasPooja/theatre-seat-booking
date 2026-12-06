
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Phone,
  Search,
  Ticket,
  X,
  XCircle,
} from "lucide-react";
import api from "../api/axios";

interface Booking {
  booking_id: number;
  customer_name: string;
  phone: string;
  status: "confirmed" | "cancelled";
  created_at: string;
  movie_name: string | null;
  show_time: string | null;
  seats: string[];
}

function formatShowTime(value: string | null) {
  if (!value) return "Time unavailable";

  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function MyBookings() {
  const navigate = useNavigate();

  const [phone, setPhone] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [bookingToCancel, setBookingToCancel] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchBookings = async (phoneNumber: string) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.get<Booking[]>("/bookings", {
        params: { phone: phoneNumber.trim() },
      });

      setBookings(response.data);
      setSearched(true);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to fetch bookings. Please try again."
      );
      setBookings([]);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedPhone = phone.trim();

    if (trimmedPhone.length < 10 || trimmedPhone.length > 20) {
      setError("Please enter a valid phone number (10–20 characters).");
      return;
    }

    await fetchBookings(trimmedPhone);
  };

  const handleCancel = async (bookingId: number) => {
    setCancellingId(bookingId);
    setError("");
    setSuccess("");

    try {
      await api.post(`/bookings/${bookingId}/cancel`);

      setSuccess(`Booking #${bookingId} cancelled successfully.`);

      // Refresh the booking list after cancellation.
      await fetchBookings(phone.trim());
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to cancel booking. Please try again."
      );
    } finally {
      setCancellingId(null);
      setBookingToCancel(null);
    }
  };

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
            Back to theatres
          </button>

          <div className="flex items-center gap-2">
            <Ticket className="text-[#d6b46a]" size={23} />
            <span className="text-xl font-bold tracking-wide">
              Cine<span className="text-[#d6b46a]">Book</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-12">
        {/* Page heading */}
        <div className="mb-9">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#d6b46a]">
            Your tickets
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">
            My Bookings
          </h1>
          <p className="mt-3 text-gray-400">
            Enter your registered phone number to find and manage your bookings.
          </p>
        </div>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#111a2e] p-5 sm:flex-row"
        >
          <div className="relative flex-1">
            <Phone
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              maxLength={20}
              className="w-full rounded-xl border border-white/10 bg-[#0b1120] py-3.5 pl-12 pr-4 text-white outline-none transition placeholder:text-gray-500 focus:border-[#d6b46a]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#d6b46a] px-7 py-3.5 font-semibold text-[#111827] transition hover:bg-[#e7c982] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search size={18} />
            {loading ? "Searching..." : "Find Bookings"}
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <XCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="mt-5 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
            {success}
          </div>
        )}

        {/* Booking results */}
        <section className="mt-9">
          {loading ? (
            <div className="py-16 text-center text-gray-400">
              Searching for your bookings...
            </div>
          ) : searched && bookings.length === 0 && !error ? (
            <div className="rounded-2xl border border-white/10 bg-[#111a2e] px-5 py-14 text-center">
              <Ticket size={38} className="mx-auto mb-4 text-gray-500" />
              <h2 className="text-xl font-semibold">No bookings found</h2>
              <p className="mt-2 text-sm text-gray-400">
                We couldn't find any bookings associated with this phone number.
              </p>
            </div>
          ) : (
            bookings.map((booking) => (
              <article
                key={booking.booking_id}
                className="mb-5 overflow-hidden rounded-2xl border border-white/10 bg-[#111a2e]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                  <div>
                    <p className="text-xs text-gray-400">Booking ID</p>
                    <p className="mt-1 font-semibold text-[#d6b46a]">
                      #{booking.booking_id}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      booking.status === "confirmed"
                        ? "bg-green-500/10 text-green-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="p-5">
                  <h2 className="text-xl font-bold">
                    {booking.movie_name || "Movie unavailable"}
                  </h2>

                  <div className="mt-4 grid gap-4 text-sm text-gray-300 sm:grid-cols-2">
                    <div className="flex items-center gap-2">
                      <CalendarDays size={17} className="text-[#d6b46a]" />
                      {formatShowTime(booking.show_time)}
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock size={17} className="text-[#d6b46a]" />
                      Booking #{booking.booking_id}
                    </div>

                    <div className="flex items-center gap-2">
                      <Phone size={17} className="text-[#d6b46a]" />
                      {booking.phone}
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin size={17} className="text-[#d6b46a]" />
                      {booking.customer_name}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <p className="mb-3 text-sm text-gray-400">
                      Selected seats
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {booking.seats.map((seat) => (
                        <span
                          key={seat}
                          className="rounded-lg border border-[#d6b46a]/30 bg-[#d6b46a]/10 px-3 py-1.5 text-sm font-semibold text-[#e7c982]"
                        >
                          {seat}
                        </span>
                      ))}
                    </div>
                  </div>

                  {booking.status === "confirmed" && (
                    <div className="mt-5 flex justify-end">
                      <button
                        onClick={() => setBookingToCancel(booking.booking_id)}
                        disabled={cancellingId !== null}
                        className="rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {cancellingId === booking.booking_id
                          ? "Cancelling..."
                          : "Cancel Booking"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))
          )}
        </section>
      </main>

      {bookingToCancel !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && cancellingId === null) {
              setBookingToCancel(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            aria-describedby="cancel-dialog-description"
            className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#111a2e] p-6 text-white shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close dialog"
              onClick={() => setBookingToCancel(null)}
              disabled={cancellingId !== null}
              className="absolute right-4 top-4 rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              <X size={20} />
            </button>
            <h2 id="cancel-dialog-title" className="text-xl font-bold">
              Cancel this booking?
            </h2>
            <p id="cancel-dialog-description" className="mt-2 text-sm leading-6 text-gray-400">
              Booking #{bookingToCancel} will be cancelled and its seats will be
              released.
            </p>
            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => handleCancel(bookingToCancel)}
                disabled={cancellingId !== null}
                className="rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancellingId === bookingToCancel ? "Cancelling..." : "Confirm cancellation"}
              </button>
              <button
                type="button"
                onClick={() => setBookingToCancel(null)}
                disabled={cancellingId !== null}
                className="rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
              >
                Keep booking
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default MyBookings;
