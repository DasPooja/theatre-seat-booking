
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LoaderCircle, Ticket, CheckCircle2 } from "lucide-react";
import api from "../api/axios";

interface Seat {
  show_seat_id: number;
  seat_id: number;
  row: string;
  number: number;
  label: string;
  status: string;
}

interface SeatResponse {
  show_id: number;
  movie_name: string;
  show_time: string;
  seats: Seat[];
}

function SeatSelection() {
  const { showId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState<SeatResponse | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSeats = async () => {
    try {
      const response = await api.get(`/shows/${showId}/seats`);
      setData(response.data);
    } catch {
      setError("Unable to load the seat layout.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeats();
  }, [showId]);

  const toggleSeat = (seat: Seat) => {
    if (seat.status !== "available") return;

    setSelectedSeats((previous) =>
      previous.includes(seat.show_seat_id)
        ? previous.filter((id) => id !== seat.show_seat_id)
        : [...previous, seat.show_seat_id]
    );
  };

  const handleBooking = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (selectedSeats.length === 0) {
      setError("Please select at least one seat.");
      return;
    }

    setBooking(true);

    try {
      const response = await api.post("/bookings", {
        show_id: Number(showId),
        customer_name: customerName.trim(),
        phone: phone.trim(),
        show_seat_ids: selectedSeats,
      });

      setSuccess(
        `Booking confirmed! Your booking ID is ${response.data.booking_id}.`
      );

      setSelectedSeats([]);
      setCustomerName("");
      setPhone("");

      await fetchSeats();
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        "Booking failed. Please refresh and try again."
      );
      await fetchSeats();
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b1020] text-white">
        <LoaderCircle className="animate-spin text-amber-400" />
        <span className="ml-3">Loading seats...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0b1020] p-8 text-center text-white">
        <p>{error || "Show not found."}</p>
        <button onClick={() => navigate("/")} className="mt-5 text-amber-400">
          Back to home
        </button>
      </div>
    );
  }

  const rows = [...new Set(data.seats.map((seat) => seat.row))];

  return (
    <div className="min-h-screen bg-[#0b1020] px-5 py-8 text-white">
      <div className="mx-auto max-w-5xl">
        <button
          onClick={() => navigate("/")}
          className="mb-8 flex items-center gap-2 text-sm text-gray-400 hover:text-amber-400"
        >
          <ArrowLeft size={18} />
          Back to shows
        </button>

        <div className="mb-8">
          <p className="text-sm uppercase tracking-widest text-amber-400">
            Select your seats
          </p>
          <h1 className="mt-2 text-3xl font-bold">{data.movie_name}</h1>
          <p className="mt-2 text-sm text-gray-400">
            {new Date(data.show_time).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#151c30] p-5 md:p-8">
          <div className="mb-10 text-center">
            <div className="mx-auto h-1.5 max-w-md rounded-full bg-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.5)]" />
            <p className="mt-3 text-xs uppercase tracking-[0.3em] text-gray-400">
              Screen this way
            </p>
          </div>

          <div className="space-y-4">
            {rows.map((row) => (
              <div key={row} className="flex items-center justify-center gap-3">
                <span className="w-5 text-sm text-gray-500">{row}</span>

                <div className="flex flex-wrap justify-center gap-2">
                  {data.seats
                    .filter((seat) => seat.row === row)
                    .map((seat) => {
                      const isSelected = selectedSeats.includes(
                        seat.show_seat_id
                      );
                      const isBooked = seat.status !== "available";

                      return (
                        <button
                          key={seat.show_seat_id}
                          disabled={isBooked}
                          onClick={() => toggleSeat(seat)}
                          title={`${seat.label} - ${seat.status}`}
                          className={`h-9 w-9 rounded-t-lg rounded-b-md border text-xs font-semibold transition ${
                            isBooked
                              ? "cursor-not-allowed border-gray-700 bg-gray-700 text-gray-500"
                              : isSelected
                              ? "border-amber-300 bg-amber-400 text-black"
                              : "border-green-500/40 bg-green-500/10 text-green-400 hover:bg-green-500/30"
                          }`}
                        >
                          {seat.number}
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-6 border-t border-white/10 pt-6 text-xs text-gray-400">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-green-500/50" />
              Available
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-amber-400" />
              Selected
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-gray-600" />
              Booked
            </span>
          </div>
        </div>

        <div className="mt-7 grid gap-7 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#151c30] p-6">
            <h2 className="text-lg font-bold">Your selection</h2>
            <p className="mt-3 text-sm text-gray-400">
              {selectedSeats.length} seat(s) selected
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {data.seats
                .filter((seat) =>
                  selectedSeats.includes(seat.show_seat_id)
                )
                .map((seat) => (
                  <span
                    key={seat.show_seat_id}
                    className="rounded-lg bg-amber-400/10 px-3 py-2 text-sm font-semibold text-amber-400"
                  >
                    {seat.label}
                  </span>
                ))}
            </div>
          </div>

          <form
            onSubmit={handleBooking}
            className="rounded-2xl border border-white/10 bg-[#151c30] p-6"
          >
            <h2 className="text-lg font-bold">Booking details</h2>

            <label className="mt-5 block text-sm text-gray-400">
              Customer name
            </label>
            <input
              required
              minLength={2}
              maxLength={150}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter your name"
              className="mt-2 w-full rounded-lg border border-white/10 bg-[#0b1020] px-4 py-3 text-white outline-none focus:border-amber-400"
            />

            <label className="mt-4 block text-sm text-gray-400">
              Phone number
            </label>
            <input
              required
              minLength={10}
              maxLength={20}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              className="mt-2 w-full rounded-lg border border-white/10 bg-[#0b1020] px-4 py-3 text-white outline-none focus:border-amber-400"
            />

            {error && (
              <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </p>
            )}

            {success && (
              <p className="mt-4 flex items-start gap-2 rounded-lg bg-green-500/10 p-3 text-sm text-green-300">
                <CheckCircle2 size={18} className="shrink-0" />
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={booking || selectedSeats.length === 0}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-5 py-3 font-bold text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {booking ? (
                <LoaderCircle className="animate-spin" size={18} />
              ) : (
                <Ticket size={18} />
              )}
              {booking ? "Booking..." : "Confirm Booking"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default SeatSelection;
