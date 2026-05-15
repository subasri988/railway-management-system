// ========================= dashboard.js =========================

const currentUser = localStorage.getItem("user");
const adminUsers = ["admin"];
let selectedTrain = null;
let pendingBooking = null;

// ─── INIT ───

window.onload = () => {
  if (!currentUser) {
    window.location.href = "index.html";
    return;
  }
  document.getElementById("dashboardTitle").textContent = `Welcome, ${currentUser}`;
  if (adminUsers.includes(currentUser)) {
    document.getElementById("adminBtn").classList.remove("hidden");
  }
  showSection("trainEnquiry");
};

// ─── AUTH ───

function logout() {
  localStorage.removeItem("user");
  window.location.href = "index.html";
}

// ─── NAVIGATION ───

function showSection(sectionId) {
  document.querySelectorAll(".section").forEach(s => s.classList.add("hidden"));
  document.getElementById(sectionId).classList.remove("hidden");
  if (sectionId === "bookingHistory") populateBookingHistory();
}

function goBackToEnquiry() {
  showSection("trainEnquiry");
  document.getElementById("trainDetails").classList.add("hidden");
  document.getElementById("noTrainsMessage").classList.add("hidden");
}

function goBackToDashboard() {
  showSection("trainEnquiry");
}

// ─── TRAIN SEARCH ───

function searchTrains() {
  const source = document.getElementById("source").value;
  const destination = document.getElementById("destination").value;

  if (!source || !destination) { alert("Please select both source and destination."); return; }
  if (source === destination) { alert("Source and destination cannot be the same."); return; }

  trains = JSON.parse(localStorage.getItem("trains")) || trains;
  const matchingTrains = trains.filter(t => t.source === source && t.destination === destination);

  document.getElementById("trainDetails").classList.add("hidden");
  document.getElementById("noTrainsMessage").classList.add("hidden");

  if (matchingTrains.length === 0) {
    document.getElementById("noTrainsMessage").classList.remove("hidden");
    return;
  }

  selectedTrain = matchingTrains[0];
  displayTrainDetails(selectedTrain);
  document.getElementById("trainDetails").classList.remove("hidden");
}

function displayTrainDetails(train) {
  document.getElementById("trainNumberDisplay").textContent = train.number;
  document.getElementById("trainNameDisplay").textContent = train.name;
  document.getElementById("trainTypeDisplay").textContent = train.type;
  document.getElementById("sourceDisplay").textContent = train.source;
  document.getElementById("destinationDisplay").textContent = train.destination;
  document.getElementById("departureTimeDisplay").textContent = formatTime(train.departureTime);
  document.getElementById("arrivalTimeDisplay").textContent = formatTime(train.arrivalTime);
  const classesList = train.classes.map(c => `${c.name} (₹${c.price})`).join(", ");
  document.getElementById("availableClassesDisplay").textContent = classesList;
}

function formatTime(timeStr) {
  const [hours, minutes] = timeStr.split(":");
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? "PM" : "AM";
  const formatted = hour % 12 || 12;
  return `${formatted}:${minutes} ${ampm}`;
}

// ─── BOOKING ───

function showBookingForm() {
  const coachSelect = document.getElementById("coachType");
  coachSelect.innerHTML = '<option value="">Select Class</option>';
  selectedTrain.classes.forEach(coach => {
    const option = document.createElement("option");
    option.value = coach.name;
    option.textContent = `${coach.name} (₹${coach.price})`;
    coachSelect.appendChild(option);
  });
  showSection("bookTicket");
}

function updateSeatAvailability() {
  const coachType = document.getElementById("coachType").value;
  if (!coachType) return;
  const coach = selectedTrain.classes.find(c => c.name === coachType);
  document.getElementById("numberOfSeats").max = coach.seats;
  document.getElementById("numberOfSeats").placeholder = `Max ${coach.seats} seats available`;
}

function selectPaymentMethod(method) {
  document.querySelectorAll(".payment-method").forEach(m => m.classList.remove("selected"));
  event.currentTarget.classList.add("selected");

  document.getElementById("cardPaymentForm").classList.add("hidden");
  document.getElementById("upiPaymentForm").classList.add("hidden");
  document.getElementById("netbankingPaymentForm").classList.add("hidden");

  if (method === "card") document.getElementById("cardPaymentForm").classList.remove("hidden");
  else if (method === "upi") document.getElementById("upiPaymentForm").classList.remove("hidden");
  else if (method === "netbanking") document.getElementById("netbankingPaymentForm").classList.remove("hidden");
}

function bookTicket() {
  const name = document.getElementById("passengerName").value.trim();
  const phone = document.getElementById("passengerPhone").value.trim();
  const coachType = document.getElementById("coachType").value;
  const seatPref = document.getElementById("seatPreference").value;
  const seats = parseInt(document.getElementById("numberOfSeats").value);
  const date = document.getElementById("bookingDate").value;

  if (!name || !phone || !coachType || !seats || !date) { alert("Please fill all fields."); return; }
  if (phone.length !== 10 || isNaN(phone)) { alert("Invalid phone number. Must be 10 digits."); return; }

  const today = new Date().toISOString().split("T")[0];
  if (date < today) { alert("Cannot book tickets for past dates."); return; }

  const coach = selectedTrain.classes.find(c => c.name === coachType);
  if (seats > coach.seats) { alert(`Only ${coach.seats} seats available in ${coachType}.`); return; }

  const totalPayment = seats * coach.price;
  const ticketID = `TICKET-${Date.now()}`;

  pendingBooking = {
    ticketID, trainName: selectedTrain.name,
    passengerName: name, passengerPhone: phone,
    coachType, seatPreference: seatPref,
    source: selectedTrain.source, destination: selectedTrain.destination,
    departureTime: selectedTrain.departureTime, arrivalTime: selectedTrain.arrivalTime,
    numberOfSeats: seats, bookingDate: date, totalPayment
  };

  // Show payment confirmation
  document.getElementById("paymentAmount").textContent = totalPayment;
  document.getElementById("transactionId").textContent = `TXN${Date.now()}`;
  showSection("paymentConfirmation");
}

function completeBooking() {
  if (!pendingBooking) return;

  const key = `bookings_${currentUser}`;
  const bookings = JSON.parse(localStorage.getItem(key)) || [];
  bookings.push(pendingBooking);
  localStorage.setItem(key, JSON.stringify(bookings));

  // Update seats
  const train = trains.find(t => t.name === pendingBooking.trainName);
  if (train) {
    const coach = train.classes.find(c => c.name === pendingBooking.coachType);
    if (coach) coach.seats -= pendingBooking.numberOfSeats;
    localStorage.setItem("trains", JSON.stringify(trains));
  }

  displayBookingConfirmation(pendingBooking);
  generateQRCode(pendingBooking);
  showSection("bookingConfirmation");
  pendingBooking = null;
}

function displayBookingConfirmation(booking) {
  document.getElementById("finalTicketID").textContent = booking.ticketID;
  document.getElementById("finalTrainName").textContent = booking.trainName;
  document.getElementById("finalPassengerName").textContent = booking.passengerName;
  document.getElementById("finalPassengerPhone").textContent = booking.passengerPhone;
  document.getElementById("finalCoachType").textContent = booking.coachType;
  document.getElementById("finalSeatPreference").textContent = booking.seatPreference;
  document.getElementById("finalSource").textContent = booking.source;
  document.getElementById("finalDestination").textContent = booking.destination;
  document.getElementById("finalDepartureTime").textContent = formatTime(booking.departureTime);
  document.getElementById("finalArrivalTime").textContent = formatTime(booking.arrivalTime);
  document.getElementById("finalNumberOfSeats").textContent = booking.numberOfSeats;
  document.getElementById("finalBookingDate").textContent = booking.bookingDate;
  document.getElementById("finalPaymentAmount").textContent = booking.totalPayment;
}

function generateQRCode(booking) {
  const qrData = `Ticket: ${booking.ticketID} | Train: ${booking.trainName} | Passenger: ${booking.passengerName} | ${booking.source} → ${booking.destination} | Date: ${booking.bookingDate} | Total: ₹${booking.totalPayment}`;
  QRCode.toCanvas(document.getElementById("qrCodeCanvas"), qrData, err => {
    if (err) console.error(err);
  });
}

// ─── CANCEL TICKET ───

function cancelTicket() {
  const ticketID = document.getElementById("ticketID").value.trim();
  const key = `bookings_${currentUser}`;
  let bookings = JSON.parse(localStorage.getItem(key)) || [];

  const index = bookings.findIndex(b => b.ticketID === ticketID);
  if (index === -1) { alert("Ticket not found!"); return; }

  const cancelled = bookings[index];
  bookings.splice(index, 1);
  localStorage.setItem(key, JSON.stringify(bookings));

  const train = trains.find(t => t.name === cancelled.trainName);
  if (train) {
    const coach = train.classes.find(c => c.name === cancelled.coachType);
    if (coach) coach.seats += cancelled.numberOfSeats;
    localStorage.setItem("trains", JSON.stringify(trains));
  }

  alert(`Ticket ${ticketID} cancelled successfully.`);
  document.getElementById("ticketID").value = "";
}

// ─── VIEW STATUS ───

function viewTicketStatus() {
  const ticketID = document.getElementById("ticketIDStatus").value.trim();
  const key = `bookings_${currentUser}`;
  const bookings = JSON.parse(localStorage.getItem(key)) || [];
  const ticket = bookings.find(b => b.ticketID === ticketID);

  if (!ticket) { alert("Ticket not found."); return; }

  document.getElementById("ticketIDDisplay").textContent = ticket.ticketID;
  document.getElementById("ticketStatusDisplay").textContent = "Confirmed ✓";
  document.getElementById("statusDetails").classList.remove("hidden");
}

// ─── BOOKING HISTORY ───

function populateBookingHistory() {
  const key = `bookings_${currentUser}`;
  const bookings = JSON.parse(localStorage.getItem(key)) || [];
  const tableBody = document.getElementById("bookingHistoryTable");
  tableBody.innerHTML = "";

  if (bookings.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:#888; padding:20px;">No bookings found.</td></tr>`;
    return;
  }

  bookings.forEach(ticket => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${ticket.ticketID}</td>
      <td>${ticket.trainName}</td>
      <td>${ticket.passengerName}</td>
      <td>${ticket.coachType}</td>
      <td>${ticket.numberOfSeats}</td>
      <td>${ticket.source}</td>
      <td>${ticket.destination}</td>
      <td>${ticket.bookingDate}</td>
      <td>₹${ticket.totalPayment}</td>`;
    tableBody.appendChild(row);
  });
}

function deleteAllHistory() {
  if (confirm("Delete all booking history? This cannot be undone.")) {
    localStorage.removeItem(`bookings_${currentUser}`);
    alert("All booking history deleted.");
    populateBookingHistory();
  }
}

// ─── ADMIN ───

function addNewTrain() {
  const number = document.getElementById("newTrainNumber").value.trim();
  const name = document.getElementById("newTrainName").value.trim();
  const type = document.getElementById("newTrainType").value;
  const source = document.getElementById("newTrainSource").value.trim();
  const destination = document.getElementById("newTrainDestination").value.trim();
  const departure = document.getElementById("newTrainDeparture").value;
  const arrival = document.getElementById("newTrainArrival").value;

  if (!number || !name || !source || !destination || !departure || !arrival) {
    alert("Please fill all fields.");
    return;
  }

  const newTrain = {
    number, name, type, source, destination,
    departureTime: departure, arrivalTime: arrival,
    classes: [
      { name: "Sleeper", price: 500, seats: 40 },
      { name: "AC", price: 1000, seats: 30 }
    ],
    stops: [source, destination]
  };

  trains.push(newTrain);
  localStorage.setItem("trains", JSON.stringify(trains));
  alert(`Train ${number} — ${name} added successfully!`);

  ["newTrainNumber","newTrainName","newTrainSource","newTrainDestination","newTrainDeparture","newTrainArrival"]
    .forEach(id => document.getElementById(id).value = "");
}
