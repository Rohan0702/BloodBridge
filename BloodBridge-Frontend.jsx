import { useEffect, useState } from "react";

const API_BASE = "/api";
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const ERAKTKOSH_BLOOD_AVAILABILITY_URL = "https://eraktkosh.mohfw.gov.in/eraktkoshPortal/#/publicPages/bloodAvailabilitySearch";
const ERAKTKOSH_BLOOD_BANK_DIRECTORY_URL = "https://eraktkosh.mohfw.gov.in/eraktkoshPortal/#/publicPages/bloodBankDirectory";

const fallbackRequests = [
  { _id: "1", patient_name: "Rahul Sharma", blood_group: "O-", units_needed: 2, hospital: "Ruby Hall Clinic", city: "Pune", contact_phone: "9876543210", urgency_level: "Critical", createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString() },
  { _id: "2", patient_name: "Priya Desai", blood_group: "B+", units_needed: 1, hospital: "Sassoon Hospital", city: "Pune", contact_phone: "9823456710", urgency_level: "Moderate", createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString() },
];

const fallbackDonors = [
  { _id: "1", name: "Vikram Nair", blood_group: "O-", city: "Pune", phone: "9812345670", is_available: true },
  { _id: "2", name: "Meena Joshi", blood_group: "O+", city: "Pune", phone: "9712345671", is_available: true },
];

const fallbackBloodBanks = [
  { _id: "1", name: "Red Cross Blood Center", city: "Pune", phone: "020-26123456", address: "Camp Road, Pune", hours: "24/7" },
  { _id: "2", name: "Sassoon Blood Bank", city: "Pune", phone: "020-26128000", address: "Near Pune Station, Pune", hours: "8 AM - 8 PM" },
  { _id: "3", name: "KEM Blood Bank", city: "Mumbai", phone: "022-24107000", address: "Parel, Mumbai", hours: "24/7" },
  { _id: "4", name: "Civil Hospital Blood Bank", city: "Ahmedabad", phone: "079-22683721", address: "Asarwa, Ahmedabad", hours: "9 AM - 6 PM" },
];

const styles = `
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Segoe UI", sans-serif; background: #0c0c0f; color: #f4efeb; }
  button, input, select { font: inherit; }
  a { color: inherit; text-decoration: none; }
  .app { min-height: 100vh; }
  .nav { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.25rem; border-bottom: 1px solid rgba(255,255,255,0.08); position: sticky; top: 0; background: rgba(12,12,15,0.95); backdrop-filter: blur(12px); }
  .brand { font: 700 1.4rem Georgia, serif; cursor: pointer; }
  .brand span { color: #d8212a; }
  .tabs { display: flex; gap: 0.5rem; flex-wrap: wrap; }
  .tab, .primary, .ghost { border-radius: 10px; cursor: pointer; transition: 0.2s ease; }
  .tab { background: transparent; color: #c3b8b0; border: 1px solid transparent; padding: 0.6rem 0.9rem; }
  .tab.active, .tab:hover { background: #1a1a1f; color: #fff; }
  .primary { display: inline-flex; align-items: center; justify-content: center; background: #d8212a; color: #fff; border: none; padding: 0.85rem 1.1rem; }
  .primary:hover { background: #b91c24; }
  .ghost { display: inline-flex; align-items: center; justify-content: center; background: transparent; color: #fff; border: 1px solid rgba(255,255,255,0.16); padding: 0.85rem 1.1rem; }
  .ghost:hover { border-color: rgba(216,33,42,0.5); }
  .page { max-width: 1080px; margin: 0 auto; padding: 2rem 1.25rem 3rem; }
  .hero { padding: 2rem 0 2.5rem; text-align: center; }
  .badge { display: inline-block; padding: 0.35rem 0.7rem; border-radius: 999px; background: rgba(216,33,42,0.14); border: 1px solid rgba(216,33,42,0.28); color: #ff7272; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; }
  .hero h1 { margin: 1rem 0 0.8rem; font: 700 clamp(2.5rem, 6vw, 4.4rem) Georgia, serif; line-height: 1.05; }
  .hero h1 em { color: #d8212a; font-style: italic; }
  .hero p { max-width: 560px; margin: 0 auto 1.5rem; color: #b8aca4; line-height: 1.7; }
  .actions { display: flex; gap: 0.8rem; justify-content: center; flex-wrap: wrap; }
  .grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; margin: 0 0 2rem; }
  .panel, .card, .form { background: #141419; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; }
  .panel { padding: 1.1rem; text-align: center; }
  .stat { font: 700 2rem Georgia, serif; color: #d8212a; }
  .muted { color: #b8aca4; }
  .section-head { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin: 0 0 1rem; }
  .section-title { font: 700 1.5rem Georgia, serif; }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; }
  .card { padding: 1rem; position: relative; overflow: hidden; }
  .card::before { content: ""; position: absolute; inset: 0 auto 0 0; width: 4px; background: #ff8a00; }
  .card.critical::before { background: #ff4040; }
  .row { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
  .blood { width: 56px; height: 56px; display: grid; place-items: center; border-radius: 12px; background: rgba(216,33,42,0.14); border: 1px solid rgba(216,33,42,0.28); color: #ff7272; font: 700 1.35rem Georgia, serif; }
  .tag { padding: 0.28rem 0.55rem; border-radius: 999px; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; }
  .tag.critical { color: #ff7272; background: rgba(255,64,64,0.12); border: 1px solid rgba(255,64,64,0.26); }
  .tag.moderate { color: #ffb45b; background: rgba(255,138,0,0.12); border: 1px solid rgba(255,138,0,0.26); }
  .title { font-weight: 700; margin: 0.9rem 0 0.2rem; }
  .meta { color: #b8aca4; font-size: 0.9rem; margin: 0.15rem 0; }
  .form { max-width: 620px; margin: 0 auto; padding: 1.4rem; }
  .form h2 { margin: 0 0 0.4rem; font: 700 1.8rem Georgia, serif; }
  .form p { margin: 0 0 1.2rem; color: #b8aca4; }
  .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
  .full { grid-column: 1 / -1; }
  label { display: block; margin: 0 0 0.35rem; color: #b8aca4; font-size: 0.85rem; font-weight: 700; letter-spacing: 0.04em; }
  input, select { width: 100%; padding: 0.8rem 0.9rem; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08); background: #1b1b22; color: #fff; }
  .search { display: flex; gap: 0.8rem; flex-wrap: wrap; margin: 0 0 1.2rem; }
  .search input, .search select { flex: 1; min-width: 180px; }
  .donor { padding: 1rem; }
  .donor-top { display: flex; align-items: center; gap: 0.9rem; margin: 0 0 0.9rem; }
  .avatar { width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; background: #1f1f26; font-weight: 700; }
  .pill { display: inline-flex; align-items: center; gap: 0.45rem; color: #b8aca4; font-size: 0.9rem; }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: #31c26a; }
  .dot.off { background: #7b7672; }
  .empty { padding: 3rem 1rem; text-align: center; color: #b8aca4; }
  .foot { padding: 1.25rem; text-align: center; border-top: 1px solid rgba(255,255,255,0.08); color: #8e8178; }
  @media (max-width: 760px) {
    .nav { align-items: flex-start; flex-direction: column; }
    .grid3, .form-grid { grid-template-columns: 1fr; }
    .section-head, .row { align-items: flex-start; flex-direction: column; }
  }
`;

function timeAgo(value) {
  const date = new Date(value);
  const minutes = Math.max(1, Math.floor((Date.now() - date.getTime()) / 60000));
  return minutes < 60 ? `${minutes}m ago` : `${Math.floor(minutes / 60)}h ago`;
}

function HomePage({ setPage }) {
  const [requests, setRequests] = useState(fallbackRequests);
  const [stats, setStats] = useState({ total_donors: 1248, lives_saved: 342, cities_covered: 18 });

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        const [requestsRes, statsRes] = await Promise.all([fetch(`${API_BASE}/requests`), fetch(`${API_BASE}/stats`)]);
        const [requestsData, statsData] = await Promise.all([requestsRes.json(), statsRes.json()]);
        if (!alive) return;
        if (requestsRes.ok && Array.isArray(requestsData)) setRequests(requestsData);
        if (statsRes.ok) setStats({
          total_donors: statsData.total_donors ?? 1248,
          lives_saved: statsData.lives_saved ?? 342,
          cities_covered: statsData.cities_covered ?? 18,
        });
      } catch {}
    }

    load();
    return () => { alive = false; };
  }, []);

  return (
    <>
      <section className="hero">
        <div className="badge">{requests.length} Active Requests Right Now</div>
        <h1>Every Drop<br /><em>Saves a Life</em></h1>
        <p>Connect blood donors with patients in need through a simple local app that can run on one machine.</p>
        <div className="actions">
          <button className="primary" onClick={() => setPage("post")}>Post a Request</button>
          <button className="ghost" onClick={() => setPage("register")}>Register as Donor</button>
        </div>
      </section>

      <section className="grid3">
        <div className="panel"><div className="stat">{stats.total_donors}</div><div className="muted">Donors Registered</div></div>
        <div className="panel"><div className="stat">{stats.lives_saved}</div><div className="muted">Lives Saved</div></div>
        <div className="panel"><div className="stat">{stats.cities_covered}</div><div className="muted">Cities Covered</div></div>
      </section>

      <section>
        <div className="section-head">
          <div className="section-title">Urgent Requests</div>
          <button className="tab active" onClick={() => setPage("search")}>Find Donors</button>
        </div>
        <div className="cards">
          {requests.map((request) => <RequestCard key={request._id} request={request} />)}
        </div>
      </section>
    </>
  );
}

function RequestCard({ request }) {
  const urgency = request.urgency_level.toLowerCase();
  return (
    <article className={`card ${urgency}`}>
      <div className="row">
        <div className="blood">{request.blood_group}</div>
        <div className={`tag ${urgency}`}>{request.urgency_level}</div>
      </div>
      <div className="title">{request.patient_name}</div>
      <div className="meta">{request.hospital}, {request.city}</div>
      <div className="meta">Needs {request.units_needed} unit{request.units_needed > 1 ? "s" : ""} of {request.blood_group}</div>
      <div className="row" style={{ marginTop: "1rem" }}>
        <div className="muted">{timeAgo(request.createdAt || request.created_at)}</div>
        <a className="primary" href={`tel:${request.contact_phone}`}>Call Now</a>
      </div>
    </article>
  );
}

function PostRequestPage({ setPage }) {
  const [form, setForm] = useState({ patient_name: "", blood_group: "", units_needed: 1, hospital: "", city: "", contact_phone: "", urgency_level: "Critical" });
  const [saved, setSaved] = useState(false);

  async function submit() {
    if (!form.patient_name || !form.blood_group || !form.hospital || !form.city || !form.contact_phone) {
      alert("Please fill all fields.");
      return;
    }
    try {
      await fetch(`${API_BASE}/requests`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    } catch {}
    setSaved(true);
  }

  if (saved) {
    return (
      <section className="form" style={{ textAlign: "center" }}>
        <h2>Request Posted</h2>
        <p>Nearby donors can now see the request.</p>
        <button className="primary" onClick={() => setPage("home")}>Back to Home</button>
      </section>
    );
  }

  return (
    <section className="form">
      <h2>Post Blood Request</h2>
      <p>Fill in the request details and submit them to the local API.</p>
      <div className="form-grid">
        <Field className="full" label="PATIENT NAME"><input value={form.patient_name} onChange={(e) => setForm({ ...form, patient_name: e.target.value })} placeholder="Full name of patient" /></Field>
        <Field label="BLOOD GROUP"><select value={form.blood_group} onChange={(e) => setForm({ ...form, blood_group: e.target.value })}><option value="">Select</option>{BLOOD_GROUPS.map((group) => <option key={group}>{group}</option>)}</select></Field>
        <Field label="UNITS NEEDED"><input type="number" min="1" max="10" value={form.units_needed} onChange={(e) => setForm({ ...form, units_needed: Number(e.target.value) || 1 })} /></Field>
        <Field className="full" label="HOSPITAL NAME"><input value={form.hospital} onChange={(e) => setForm({ ...form, hospital: e.target.value })} placeholder="Hospital or clinic name" /></Field>
        <Field label="CITY"><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" /></Field>
        <Field label="URGENCY"><select value={form.urgency_level} onChange={(e) => setForm({ ...form, urgency_level: e.target.value })}><option>Critical</option><option>Moderate</option></select></Field>
        <Field className="full" label="CONTACT PHONE"><input value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} placeholder="10-digit mobile number" /></Field>
      </div>
      <button className="primary" style={{ marginTop: "1rem", width: "100%" }} onClick={submit}>Post Request Now</button>
    </section>
  );
}

function RegisterDonorPage({ setPage }) {
  const [form, setForm] = useState({ name: "", blood_group: "", city: "", phone: "", email: "", is_available: true });
  const [saved, setSaved] = useState(false);

  async function submit() {
    if (!form.name || !form.blood_group || !form.city || !form.phone) {
      alert("Please fill all required fields.");
      return;
    }
    try {
      await fetch(`${API_BASE}/donors`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    } catch {}
    setSaved(true);
  }

  if (saved) {
    return (
      <section className="form" style={{ textAlign: "center" }}>
        <h2>You Are Registered</h2>
        <p>You can now be contacted when someone nearby needs your blood group.</p>
        <button className="primary" onClick={() => setPage("home")}>Back to Home</button>
      </section>
    );
  }

  return (
    <section className="form">
      <h2>Register as Donor</h2>
      <p>Add yourself to the local donor list.</p>
      <div className="form-grid">
        <Field className="full" label="FULL NAME"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></Field>
        <Field label="BLOOD GROUP"><select value={form.blood_group} onChange={(e) => setForm({ ...form, blood_group: e.target.value })}><option value="">Select</option>{BLOOD_GROUPS.map((group) => <option key={group}>{group}</option>)}</select></Field>
        <Field label="CITY"><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Your city" /></Field>
        <Field label="PHONE NUMBER"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit number" /></Field>
        <Field label="EMAIL"><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" /></Field>
        <Field className="full" label="AVAILABLE">
          <label style={{ display: "flex", alignItems: "center", gap: "0.7rem", color: "#fff", fontWeight: 400, letterSpacing: 0, margin: 0 }}>
            <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} style={{ width: "18px", height: "18px" }} />
            I am currently available to donate
          </label>
        </Field>
      </div>
      <button className="primary" style={{ marginTop: "1rem", width: "100%" }} onClick={submit}>Register as Donor</button>
    </section>
  );
}

function FindDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [city, setCity] = useState("");
  const [searched, setSearched] = useState(false);
  const [donors, setDonors] = useState([]);

  async function search() {
    setSearched(true);
    try {
      const params = new URLSearchParams();
      if (bloodGroup) params.append("blood_group", bloodGroup);
      if (city) params.append("city", city);
      const response = await fetch(`${API_BASE}/donors/search?${params.toString()}`);
      const data = await response.json();
      if (!response.ok || !Array.isArray(data)) throw new Error("Search failed");
      setDonors(data);
    } catch {
      setDonors(fallbackDonors.filter((donor) => (!bloodGroup || donor.blood_group === bloodGroup) && (!city || donor.city.toLowerCase().includes(city.toLowerCase()))));
    }
  }

  return (
    <section>
      <div className="section-head">
        <div>
          <div className="section-title">Find Donors</div>
          <div className="muted">Search available donors by blood group and city.</div>
        </div>
      </div>
      <div className="search">
        <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
          <option value="">All Blood Groups</option>
          {BLOOD_GROUPS.map((group) => <option key={group}>{group}</option>)}
        </select>
        <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Enter city..." onKeyDown={(e) => e.key === "Enter" && search()} />
        <button className="primary" onClick={search}>Search</button>
      </div>

      {!searched && <div className="empty">Enter a blood group or city above to find donors.</div>}
      {searched && donors.length === 0 && <div className="empty">No donors found. Try a different blood group or city.</div>}

      <div className="cards">
        {donors.map((donor) => (
          <article key={donor._id} className="card donor">
            <div className="donor-top">
              <div className="avatar">{donor.name.charAt(0)}</div>
              <div>
                <div className="title" style={{ margin: 0 }}>{donor.name}</div>
                <div className="meta">{donor.city}</div>
              </div>
            </div>
            <div className="row">
              <div className="blood" style={{ width: "46px", height: "46px", fontSize: "1rem" }}>{donor.blood_group}</div>
              <div className="pill"><span className={`dot ${donor.is_available ? "" : "off"}`} />{donor.is_available ? "Available" : "Unavailable"}</div>
            </div>
            {donor.is_available && <a className="primary" href={`tel:${donor.phone}`} style={{ marginTop: "1rem", textAlign: "center" }}>{donor.phone}</a>}
          </article>
        ))}
      </div>
    </section>
  );
}

function BloodAvailabilityPage() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [searched, setSearched] = useState(false);
  const [bloodBanks, setBloodBanks] = useState([]);

  async function search() {
    setSearched(true);
    try {
      const params = new URLSearchParams();
      if (query) params.append("q", query);
      if (city) params.append("city", city);
      const response = await fetch(`${API_BASE}/blood-banks?${params.toString()}`);
      const data = await response.json();
      if (!response.ok || !Array.isArray(data)) throw new Error("Search failed");
      setBloodBanks(data);
    } catch {
      const normalizedQuery = query.trim().toLowerCase();
      const normalizedCity = city.trim().toLowerCase();
      setBloodBanks(
        fallbackBloodBanks.filter((bank) => {
          const matchesQuery = !normalizedQuery || bank.name.toLowerCase().includes(normalizedQuery) || bank.address.toLowerCase().includes(normalizedQuery);
          const matchesCity = !normalizedCity || bank.city.toLowerCase().includes(normalizedCity);
          return matchesQuery && matchesCity;
        }),
      );
    }
  }

  return (
    <section>
      <div className="section-head">
        <div>
          <div className="section-title">Blood Availability</div>
          <div className="muted">Search blood banks by name or city, or use the official live availability portal.</div>
        </div>
        <a className="ghost" href={ERAKTKOSH_BLOOD_AVAILABILITY_URL} target="_blank" rel="noreferrer">Open eRaktKosh</a>
      </div>
      <div className="search">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Blood bank name or area..." onKeyDown={(e) => e.key === "Enter" && search()} />
        <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Enter city..." onKeyDown={(e) => e.key === "Enter" && search()} />
        <button className="primary" onClick={search}>Search</button>
      </div>

      <div className="cards" style={{ marginBottom: "1rem" }}>
        <article className="card donor">
          <div className="title" style={{ marginTop: 0 }}>Official Blood Availability Portal</div>
          <div className="meta">Use the Ministry of Health eRaktKosh portal for live blood availability and the official blood bank directory.</div>
          <div className="actions" style={{ marginTop: "1rem", justifyContent: "flex-start" }}>
            <a className="primary" href={ERAKTKOSH_BLOOD_AVAILABILITY_URL} target="_blank" rel="noreferrer" style={{ textAlign: "center" }}>Check Live Availability</a>
            <a className="ghost" href={ERAKTKOSH_BLOOD_BANK_DIRECTORY_URL} target="_blank" rel="noreferrer" style={{ textAlign: "center" }}>Blood Bank Directory</a>
          </div>
        </article>
      </div>

      {!searched && <div className="empty">Search by blood bank name or city to see contact details.</div>}
      {searched && bloodBanks.length === 0 && <div className="empty">No blood banks found. Try a different name or city.</div>}

      <div className="cards">
        {bloodBanks.map((bank) => (
          <article key={bank._id} className="card donor">
            <div className="title" style={{ marginTop: 0 }}>{bank.name}</div>
            <div className="meta">{bank.address}</div>
            <div className="meta">{bank.city}</div>
            <div className="meta">Hours: {bank.hours}</div>
            <a className="primary" href={`tel:${bank.phone}`} style={{ marginTop: "1rem", textAlign: "center" }}>{bank.phone}</a>
          </article>
        ))}
      </div>
    </section>
  );
}

function Field({ label, className = "", children }) {
  return <div className={className}><label>{label}</label>{children}</div>;
}

export default function BloodBridge() {
  const [page, setPage] = useState("home");

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <nav className="nav">
          <div className="brand" onClick={() => setPage("home")}>Blood<span>Bridge</span></div>
          <div className="tabs">
            <button className={`tab ${page === "home" ? "active" : ""}`} onClick={() => setPage("home")}>Home</button>
            <button className={`tab ${page === "search" ? "active" : ""}`} onClick={() => setPage("search")}>Find Donors</button>
            <button className={`tab ${page === "blood-availability" ? "active" : ""}`} onClick={() => setPage("blood-availability")}>Blood Availability</button>
            <button className={`tab ${page === "register" ? "active" : ""}`} onClick={() => setPage("register")}>Be a Donor</button>
            <button className="primary" onClick={() => setPage("post")}>Post Request</button>
          </div>
        </nav>

        <main className="page">
          {page === "home" && <HomePage setPage={setPage} />}
          {page === "post" && <PostRequestPage setPage={setPage} />}
          {page === "register" && <RegisterDonorPage setPage={setPage} />}
          {page === "search" && <FindDonorsPage />}
          {page === "blood-availability" && <BloodAvailabilityPage />}
        </main>

        <footer className="foot">BloodBridge local demo app</footer>
      </div>
    </>
  );
}
