const path = require("path");

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const publicDir = path.join(__dirname, "public");

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017";
const MONGO_DB_NAME = process.env.MONGO_DB_NAME || "bloodbridge";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const REQUEST_STATUSES = ["Active", "Fulfilled", "Cancelled"];
const URGENCY_LEVELS = ["Critical", "Moderate"];
const BLOOD_BANKS = [
  { _id: "1", name: "Red Cross Blood Center", city: "Pune", phone: "020-26123456", address: "Camp Road, Pune", hours: "24/7" },
  { _id: "2", name: "Sassoon Blood Bank", city: "Pune", phone: "020-26128000", address: "Near Pune Station, Pune", hours: "8 AM - 8 PM" },
  { _id: "3", name: "KEM Blood Bank", city: "Mumbai", phone: "022-24107000", address: "Parel, Mumbai", hours: "24/7" },
  { _id: "4", name: "Civil Hospital Blood Bank", city: "Ahmedabad", phone: "079-22683721", address: "Asarwa, Ahmedabad", hours: "9 AM - 6 PM" },
];

app.use(cors());
app.use(express.json());
app.use(express.static(publicDir));

const donorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    blood_group: { type: String, required: true, enum: BLOOD_GROUPS },
    city: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, default: "" },
    is_available: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const requestSchema = new mongoose.Schema(
  {
    patient_name: { type: String, required: true, trim: true },
    blood_group: { type: String, required: true, enum: BLOOD_GROUPS },
    units_needed: { type: Number, required: true, min: 1, max: 20 },
    hospital: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    contact_phone: { type: String, required: true, trim: true },
    urgency_level: { type: String, enum: URGENCY_LEVELS, default: "Critical" },
    status: { type: String, enum: REQUEST_STATUSES, default: "Active" },
  },
  { timestamps: true },
);

const Donor = mongoose.model("Donor", donorSchema);
const Request = mongoose.model("Request", requestSchema);

function cityRegex(city) {
  return new RegExp(String(city).trim(), "i");
}

app.post("/api/donors", async (req, res) => {
  try {
    const donor = await Donor.create(req.body);
    return res.status(201).json({ message: "Donor registered successfully!", donor });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

app.get("/api/donors/search", async (req, res) => {
  try {
    const { blood_group: bloodGroup, city } = req.query;
    const filter = {};

    if (bloodGroup) filter.blood_group = bloodGroup;
    if (city) filter.city = cityRegex(city);

    const donors = await Donor.find(filter).sort({ is_available: -1, createdAt: -1 });
    return res.json(donors);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get("/api/donors", async (_req, res) => {
  try {
    const donors = await Donor.find().sort({ is_available: -1, createdAt: -1 });
    return res.json(donors);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get("/api/blood-banks", (req, res) => {
  try {
    const { q = "", city = "" } = req.query;
    const query = String(q).trim().toLowerCase();
    const queryCity = String(city).trim().toLowerCase();

    const results = BLOOD_BANKS.filter((bank) => {
      const matchesQuery = !query || bank.name.toLowerCase().includes(query) || bank.address.toLowerCase().includes(query);
      const matchesCity = !queryCity || bank.city.toLowerCase().includes(queryCity);
      return matchesQuery && matchesCity;
    });

    return res.json(results);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.patch("/api/donors/:id/availability", async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id);

    if (!donor) {
      return res.status(404).json({ error: "Donor not found" });
    }

    donor.is_available = !donor.is_available;
    await donor.save();

    return res.json({ message: "Availability updated", is_available: donor.is_available });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post("/api/requests", async (req, res) => {
  try {
    const request = await Request.create(req.body);
    const matchedDonors = await Donor.find({
      blood_group: request.blood_group,
      city: cityRegex(request.city),
      is_available: true,
    }).sort({ createdAt: -1 });

    return res.status(201).json({
      message: "Request posted successfully!",
      request,
      matched_donors: matchedDonors,
      matched_count: matchedDonors.length,
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

app.get("/api/requests", async (req, res) => {
  try {
    const { city, blood_group: bloodGroup, status } = req.query;
    const filter = {};

    if (city) filter.city = cityRegex(city);
    if (bloodGroup) filter.blood_group = bloodGroup;
    filter.status = status || "Active";

    const requests = await Request.find(filter).sort({ createdAt: -1 });
    return res.json(requests);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get("/api/requests/:id", async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ error: "Request not found" });
    }

    const matchedDonors = await Donor.find({
      blood_group: request.blood_group,
      city: cityRegex(request.city),
      is_available: true,
    }).sort({ createdAt: -1 });

    return res.json({ request, matched_donors: matchedDonors });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.patch("/api/requests/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    if (!REQUEST_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Status must be Active, Fulfilled, or Cancelled." });
    }

    const request = await Request.findByIdAndUpdate(req.params.id, { status }, { new: true });

    if (!request) {
      return res.status(404).json({ error: "Request not found" });
    }

    return res.json({ message: "Status updated", request });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get("/api/stats", async (_req, res) => {
  try {
    const [totalDonors, availableDonors, totalRequests, activeRequests, fulfilledRequests, cities] = await Promise.all([
      Donor.countDocuments(),
      Donor.countDocuments({ is_available: true }),
      Request.countDocuments(),
      Request.countDocuments({ status: "Active" }),
      Request.countDocuments({ status: "Fulfilled" }),
      Donor.distinct("city"),
    ]);

    return res.json({
      total_donors: totalDonors,
      available_donors: availableDonors,
      total_requests: totalRequests,
      active_requests: activeRequests,
      lives_saved: fulfilledRequests,
      cities_covered: cities.length,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get("/api/health", (_req, res) => {
  return res.json({
    status: "BloodBridge API is running",
    storage: "mongodb",
    uri: MONGO_URI,
    db_name: MONGO_DB_NAME,
    ready_state: mongoose.connection.readyState,
  });
});

app.get("/", (_req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI, {
      dbName: MONGO_DB_NAME,
    });

    console.log(`MongoDB connected at ${MONGO_URI}/${MONGO_DB_NAME}`);

    app.listen(PORT, () => {
      console.log(`BloodBridge running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
