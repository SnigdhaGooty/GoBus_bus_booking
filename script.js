const sampleBuses = [
  {
    id: 1,
    name: "Kaveri Express",
    from: "Bengaluru",
    to: "Chennai",
    departure: "06:30",
    duration: "6h 20m",
    price: 899,
    seatsLeft: 12,
    rating: 4.7,
    amenities: ["AC", "Wi-Fi", "Charging", "Water"],
    bookedSeats: [2, 5, 8, 11, 13],
  },
  {
    id: 2,
    name: "Pearl Travels",
    from: "Bengaluru",
    to: "Chennai",
    departure: "09:15",
    duration: "6h 45m",
    price: 749,
    seatsLeft: 19,
    rating: 4.4,
    amenities: ["Sleeper", "AC", "Snacks"],
    bookedSeats: [4, 9, 17],
  },
  {
    id: 3,
    name: "Srinivasa Royal",
    from: "Mumbai",
    to: "Pune",
    departure: "18:00",
    duration: "3h 10m",
    price: 599,
    seatsLeft: 7,
    rating: 4.8,
    amenities: ["AC", "Live Tracking", "Water"],
    bookedSeats: [1, 6, 12, 15],
  },
  {
    id: 4,
    name: "Royal Connect",
    from: "Hyderabad",
    to: "Vijayawada",
    departure: "07:10",
    duration: "7h 30m",
    price: 699,
    seatsLeft: 15,
    rating: 4.5,
    amenities: ["AC", "Sleeper", "Water"],
    bookedSeats: [3, 7, 12],
  },
  {
    id: 5,
    name: "Blue Star",
    from: "Coimbatore",
    to: "Bengaluru",
    departure: "21:00",
    duration: "5h 40m",
    price: 649,
    seatsLeft: 9,
    rating: 4.3,
    amenities: ["AC", "Charging", "Snacks"],
    bookedSeats: [1, 8, 14],
  },
  {
    id: 6,
    name: "City Glide",
    from: "Delhi",
    to: "Jaipur",
    departure: "22:20",
    duration: "5h 50m",
    price: 799,
    seatsLeft: 11,
    rating: 4.6,
    amenities: ["AC", "Wi-Fi", "Water"],
    bookedSeats: [2, 6, 10],
  },
  {
    id: 7,
    name: "Sunrise Express",
    from: "Pune",
    to: "Mumbai",
    departure: "05:50",
    duration: "2h 40m",
    price: 499,
    seatsLeft: 18,
    rating: 4.2,
    amenities: ["Non-AC", "Charging", "Water"],
    bookedSeats: [4, 9, 15],
  },
];

const state = {
  selectedBusId: null,
  selectedSeat: null,
};

async function fetchBookings() {
  const response = await fetch('/api/bookings');
  if (!response.ok) {
    throw new Error('Unable to load bookings');
  }
  return response.json();
}

async function saveBooking(booking) {
  const response = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  
    body: JSON.stringify(booking),
  });

  if (!response.ok) {
    throw new Error('Booking could not be saved');
  }

  return response.json();
}

const busResults = document.getElementById("bus-results");
const searchForm = document.getElementById("search-form");
const selectedBusBox = document.getElementById("selected-bus");
const seatMap = document.getElementById("seat-map");
const bookingForm = document.getElementById("booking-form");
const bookingMessage = document.getElementById("booking-message");
const bookingsList = document.getElementById("bookings-list");
const passengersInput = document.getElementById("passenger-name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");

function normalizeText(value) {
  return (value || "").trim().toLowerCase();
}

function renderBuses(filter = {}) {
  const from = normalizeText(filter.from);
  const to = normalizeText(filter.to);

  const filtered = sampleBuses.filter((bus) => {
    const matchesFrom = !from || normalizeText(bus.from).includes(from);
    const matchesTo = !to || normalizeText(bus.to).includes(to);
    return matchesFrom && matchesTo;
  });

  if (!filtered.length) {
    busResults.innerHTML = '<p class="empty">No buses found for this route.</p>';
    return;
  }

  busResults.innerHTML = filtered
    .map(
      (bus) => `
        <article class="bus-card">
          <div>
            <h3>${bus.name}</h3>
            <div class="bus-meta">${bus.from} → ${bus.to} • ${bus.departure} • ${bus.duration}</div>
            <div class="bus-amenities">${bus.amenities.join(" • ")} • ⭐ ${bus.rating}</div>
          </div>
          <div class="bus-price">
            <span class="price-tag">₹${bus.price}</span>
            <div>${bus.seatsLeft} seats left</div>
            <button type="button" data-bus-id="${bus.id}">Book Now</button>
          </div>
        </article>
      `
    )
    .join("");
}

function renderSelectedBus() {
  const bus = sampleBuses.find((item) => item.id === state.selectedBusId);
  if (!bus) {
    selectedBusBox.innerHTML = '<p>Select a bus to begin booking.</p>';
    seatMap.innerHTML = "";
    state.selectedSeat = null;
    return;
  }

  selectedBusBox.innerHTML = `
    <strong>${bus.name}</strong>
    <div>${bus.from} → ${bus.to}</div>
    <div>${bus.departure} • ${bus.duration}</div>
    <div>₹${bus.price} • ${bus.seatsLeft} seats left</div>
  `;

  renderSeatMap(bus);
}

function renderSeatMap(bus) {
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];

  seatMap.innerHTML = rows
    .map((rowLabel, rowIndex) => {
      const leftSeats = [1, 2].map((position) => {
        const seatNumber = rowIndex * 4 + position;
        const booked = bus.bookedSeats.includes(seatNumber);
        const active = state.selectedSeat === seatNumber ? "active" : "";
        return `
          <button
            type="button"
            class="seat-btn ${active}"
            data-seat="${seatNumber}"
            ${booked ? "disabled" : ""}
          >
            <span class="seat-number">${rowLabel}${position}</span>
            <span class="seat-type">Seat</span>
          </button>
        `;
      });

      const rightSeats = [3, 4].map((position) => {
        const seatNumber = rowIndex * 4 + position;
        const booked = bus.bookedSeats.includes(seatNumber);
        const active = state.selectedSeat === seatNumber ? "active" : "";
        return `
          <button
            type="button"
            class="seat-btn ${active}"
            data-seat="${seatNumber}"
            ${booked ? "disabled" : ""}
          >
            <span class="seat-number">${rowLabel}${position}</span>
            <span class="seat-type">Seat</span>
          </button>
        `;
      });

      return `
        <div class="seat-row">
          <span class="row-label">${rowLabel}</span>
          ${leftSeats.join("")} 
          <span class="aisle"></span>
          ${rightSeats.join("")}
        </div>
      `;
    })
    .join("");

  seatMap.querySelectorAll(".seat-btn:not(:disabled)").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedSeat = Number(button.dataset.seat);
      renderSelectedBus();
    });
  });
}

async function renderBookings() {
  bookingsList.innerHTML = '<p class="empty">Loading recent bookings...</p>';

  try {
    const bookings = await fetchBookings();
    if (!bookings.length) {
      bookingsList.innerHTML = '<p class="empty">No bookings yet.</p>';
      return;
    }

    bookingsList.innerHTML = bookings
      .slice(-3)
      .reverse()
      .map(
        (booking) => `
          <div class="booking-item">
            <strong>${booking.passengerName}</strong>
            <div>${booking.busName}</div>
            <div>Seat ${booking.seat} • ${booking.route}</div>
            <div>${booking.email}</div>
          </div>
        `
      )
      .join("");
  } catch (error) {
    bookingsList.innerHTML = '<p class="empty">Unable to load bookings right now.</p>';
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(searchForm);
  renderBuses({
    from: formData.get("from"),
    to: formData.get("to"),
  });
});

busResults.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-bus-id]");
  if (!button) return;

  state.selectedBusId = Number(button.dataset.busId);
  state.selectedSeat = null;
  renderSelectedBus();
  bookingMessage.textContent = "";
});

bookingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const bus = sampleBuses.find((item) => item.id === state.selectedBusId);

  if (!bus) {
    bookingMessage.textContent = "Please select a bus first.";
    return;
  }

  if (state.selectedSeat === null) {
    bookingMessage.textContent = "Please select a seat first.";
    return;
  }

  const booking = {
    passengerName: passengersInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    busName: bus.name,
    route: `${bus.from} → ${bus.to}`,
    seat: state.selectedSeat,
    bookedAt: new Date().toLocaleString(),
  };

  try {
    await saveBooking(booking);
    bookingMessage.textContent = `Booking confirmed for ${booking.passengerName} on seat ${booking.seat}.`;
    bookingForm.reset();
    await renderBookings();
  } catch (error) {
    bookingMessage.textContent = error.message;
  }
});

renderBuses({ from: "Bengaluru", to: "Chennai" });
renderSelectedBus();
renderBookings();
