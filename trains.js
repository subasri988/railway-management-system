// ========================= trains.js =========================

const defaultTrains = [
  {
    number: "12635",
    name: "Vaigai Express",
    type: "Superfast",
    source: "Chennai",
    destination: "Madurai",
    departureTime: "13:40",
    arrivalTime: "21:15",
    classes: [
      { name: "Sleeper", price: 450, seats: 40 },
      { name: "3AC", price: 950, seats: 30 },
      { name: "2AC", price: 1350, seats: 20 }
    ],
    stops: ["Chennai", "Villupuram", "Trichy", "Dindigul", "Madurai"]
  },
  {
    number: "12609",
    name: "Bangalore Mail",
    type: "Superfast",
    source: "Chennai",
    destination: "Bangalore",
    departureTime: "22:15",
    arrivalTime: "06:00",
    classes: [
      { name: "Sleeper", price: 550, seats: 50 },
      { name: "3AC", price: 1200, seats: 35 },
      { name: "2AC", price: 1750, seats: 25 }
    ],
    stops: ["Chennai", "Katpadi", "Jolarpet", "Bangalore"]
  },
  {
    number: "12675",
    name: "Kovai Express",
    type: "Superfast",
    source: "Chennai",
    destination: "Coimbatore",
    departureTime: "15:15",
    arrivalTime: "22:10",
    classes: [
      { name: "Sleeper", price: 500, seats: 45 },
      { name: "3AC", price: 1100, seats: 32 },
      { name: "2AC", price: 1600, seats: 22 }
    ],
    stops: ["Chennai", "Katpadi", "Salem", "Erode", "Coimbatore"]
  },
  {
    number: "12637",
    name: "Pallavan Express",
    type: "Superfast",
    source: "Chennai",
    destination: "Trichy",
    departureTime: "07:15",
    arrivalTime: "13:05",
    classes: [
      { name: "Sleeper", price: 350, seats: 35 },
      { name: "3AC", price: 850, seats: 28 },
      { name: "2AC", price: 1250, seats: 18 }
    ],
    stops: ["Chennai", "Villupuram", "Trichy"]
  },
  {
    number: "12661",
    name: "Pandian Express",
    type: "Superfast",
    source: "Chennai",
    destination: "Madurai",
    departureTime: "21:30",
    arrivalTime: "05:15",
    classes: [
      { name: "Sleeper", price: 480, seats: 42 },
      { name: "3AC", price: 1050, seats: 30 },
      { name: "2AC", price: 1550, seats: 20 }
    ],
    stops: ["Chennai", "Villupuram", "Trichy", "Madurai"]
  },
  {
    number: "12657",
    name: "Brindavan Express",
    type: "Superfast",
    source: "Chennai",
    destination: "Bangalore",
    departureTime: "08:00",
    arrivalTime: "13:45",
    classes: [
      { name: "Sleeper", price: 500, seats: 48 },
      { name: "3AC", price: 1150, seats: 34 },
      { name: "2AC", price: 1650, seats: 24 }
    ],
    stops: ["Chennai", "Katpadi", "Bangalore"]
  }
];

// Load trains from localStorage or use default
let trains = JSON.parse(localStorage.getItem("trains")) || defaultTrains;
if (!localStorage.getItem("trains")) {
  localStorage.setItem("trains", JSON.stringify(trains));
}
