import React, { useState, useMemo } from "react";
import {
  GraduationCap,
  Building2,
  ShieldCheck,
  ArrowLeft,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Briefcase,
  TrendingUp,
  Stamp,
  CalendarClock,
  ListChecks,
  AlertCircle,
  Video,
  MapPin,
} from "lucide-react";

/* ---------------------------------------------------------
   DESIGN TOKENS — "The Ledger" : a campus placement-office
   register book. Navy cloth cover, gold foil, aged paper,
   wax-seal stamps for drive status instead of generic badges.
--------------------------------------------------------- */
const C = {
  navy: "#132043",
  navyDeep: "#0B1530",
  gold: "#C6972E",
  goldSoft: "#E4C878",
  paper: "#F6F1E4",
  paperDeep: "#EDE4CE",
  ink: "#2B2418",
  inkSoft: "#6B6252",
  line: "#D8CBA8",
  green: "#3F6B4F",
  greenBg: "#E4EEDF",
  red: "#9C4634",
  redBg: "#F3E1D8",
  amber: "#9C7A22",
  amberBg: "#F3E7C7",
};

const FONTS = (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Source+Serif+4:opsz,wght@8..60,400;8..60,500;8..60,600&family=IBM+Plex+Mono:wght@500&display=swap');
    .pms-root { font-family: 'Source Serif 4', Georgia, serif; }
    .pms-display { font-family: 'Playfair Display', Georgia, serif; }
    .pms-mono { font-family: 'IBM Plex Mono', monospace; letter-spacing: 0.04em; }
    .pms-btn { transition: transform .15s ease, box-shadow .15s ease, background-color .15s ease; }
    .pms-btn:active { transform: translateY(1px); }
    .pms-card { transition: box-shadow .2s ease, transform .2s ease; }
    .pms-field:focus { outline: 2px solid ${C.gold}; outline-offset: 2px; }
    .pms-seal { transition: transform .3s ease; }
    .pms-row:hover .pms-seal { transform: rotate(-6deg) scale(1.05); }
  `}</style>
);

/* ---------------------------------------------------------
   SEED DATA
--------------------------------------------------------- */
const seedStudents = [
  { id: "S001", name: "Ananya Rao", roll: "21CS014", branch: "CSE", cgpa: 8.9, email: "ananya.rao@campus.edu", resume: "ananya_rao_resume.pdf" },
  { id: "S002", name: "Rohit Verma", roll: "21EC031", branch: "ECE", cgpa: 7.6, email: "rohit.verma@campus.edu", resume: "rohit_verma_resume.pdf" },
  { id: "S003", name: "Meera Iyer", roll: "21IT009", branch: "IT", cgpa: 9.2, email: "meera.iyer@campus.edu", resume: "meera_iyer_resume.pdf" },
];

const seedDrives = [
  { id: "D001", company: "Northwind Systems", role: "Software Engineer", package: 12.5, minCgpa: 7.5, branches: ["CSE", "IT"], status: "Open", description: "Full-stack development on core platform services." },
  { id: "D002", company: "Bluepeak Analytics", role: "Data Analyst", package: 8.0, minCgpa: 7.0, branches: ["CSE", "IT", "ECE"], status: "Open", description: "Business intelligence and reporting for retail clients." },
  { id: "D003", company: "Ferrotech Robotics", role: "Embedded Engineer", package: 10.0, minCgpa: 8.0, branches: ["ECE"], status: "Closed", description: "Firmware for industrial robotic arms." },
];

const seedApplications = [
  { id: "A001", studentId: "S001", driveId: "D001", status: "Shortlisted" },
  { id: "A002", studentId: "S003", driveId: "D002", status: "Applied" },
  { id: "A003", studentId: "S002", driveId: "D003", status: "Rejected" },
];

const seedInterviews = [
  { id: "I001", applicationId: "A001", date: "2026-09-03", time: "10:30", mode: "Online", panel: "Panel A — Northwind Systems", location: "Google Meet link shared via email" },
];

/* ---------------------------------------------------------
   ELIGIBILITY LOGIC
--------------------------------------------------------- */
function checkEligibility(student, drive) {
  const checks = [
    { label: `Branch (${drive.branches.join(", ")})`, pass: drive.branches.includes(student.branch), detail: `Your branch: ${student.branch}` },
    { label: `Minimum CGPA ${drive.minCgpa}`, pass: student.cgpa >= drive.minCgpa, detail: `Your CGPA: ${student.cgpa}` },
    { label: "Drive is open", pass: drive.status === "Open", detail: `Status: ${drive.status}` },
  ];
  return { checks, eligible: checks.every((c) => c.pass) };
}

/* ---------------------------------------------------------
   SMALL UI PRIMITIVES
--------------------------------------------------------- */
function Seal({ status }) {
  const map = {
    Open: { c: C.green, bg: C.greenBg, label: "OPEN" },
    Closed: { c: C.red, bg: C.redBg, label: "CLOSED" },
    Applied: { c: C.amber, bg: C.amberBg, label: "APPLIED" },
    Shortlisted: { c: C.navy, bg: C.paperDeep, label: "SHORTLISTED" },
    Selected: { c: C.green, bg: C.greenBg, label: "SELECTED" },
    Rejected: { c: C.red, bg: C.redBg, label: "REJECTED" },
    Scheduled: { c: C.navy, bg: C.paperDeep, label: "INTERVIEW SET" },
  };
  const s = map[status] || map.Applied;
  return (
    <span
      className="pms-seal pms-mono inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium"
      style={{ color: s.c, backgroundColor: s.bg, border: `1px solid ${s.c}55` }}
    >
      <Stamp size={12} />
      {s.label}
    </span>
  );
}

function Card({ children, style, className = "" }) {
  return (
    <div
      className={`pms-card rounded-lg p-5 ${className}`}
      style={{
        backgroundColor: C.paper,
        border: `1px solid ${C.line}`,
        boxShadow: "0 1px 0 rgba(43,36,24,0.05)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block mb-4">
      <span className="pms-mono block text-xs mb-1" style={{ color: C.inkSoft }}>
        {label.toUpperCase()}
      </span>
      {children}
    </label>
  );
}

const inputStyle = {
  width: "100%",
  padding: "9px 11px",
  borderRadius: "6px",
  border: `1px solid ${C.line}`,
  backgroundColor: "#FFFDF8",
  color: C.ink,
  fontFamily: "'Source Serif 4', Georgia, serif",
  fontSize: "15px",
};

function PrimaryButton({ children, onClick, type = "button", full }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="pms-btn rounded-md px-4 py-2 font-medium text-sm"
      style={{
        backgroundColor: C.navy,
        color: C.goldSoft,
        width: full ? "100%" : undefined,
        boxShadow: "0 1px 2px rgba(0,0,0,0.15)",
      }}
    >
      {children}
    </button>
  );
}

function GhostButton({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      className="pms-btn rounded-md px-3 py-1.5 text-xs font-medium pms-mono"
      style={{ border: `1px solid ${C.navy}55`, color: C.navy, backgroundColor: "transparent" }}
    >
      {children}
    </button>
  );
}

/* ---------------------------------------------------------
   HEADER / SHELL
--------------------------------------------------------- */
function Shell({ roleLabel, onBack, children }) {
  return (
    <div className="pms-root min-h-screen w-full" style={{ backgroundColor: C.paperDeep }}>
      <div style={{ backgroundColor: C.navyDeep, borderBottom: `3px solid ${C.gold}` }}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="rounded-full flex items-center justify-center"
              style={{ width: 36, height: 36, border: `1.5px solid ${C.goldSoft}` }}
            >
              <ShieldCheck size={18} color={C.goldSoft} />
            </div>
            <div>
              <div className="pms-display text-lg" style={{ color: C.paper, lineHeight: 1 }}>
                Institute Placement Register
              </div>
              <div className="pms-mono text-[10px]" style={{ color: C.goldSoft }}>
                {roleLabel}
              </div>
            </div>
          </div>
          {onBack && (
            <button
              onClick={onBack}
              className="pms-btn flex items-center gap-1 text-xs pms-mono px-3 py-1.5 rounded-md"
              style={{ color: C.paper, border: `1px solid ${C.paper}44` }}
            >
              <ArrowLeft size={13} /> SWITCH ROLE
            </button>
          )}
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-6 py-8">{children}</div>
    </div>
  );
}

/* ---------------------------------------------------------
   LANDING
--------------------------------------------------------- */
function Landing({ onPick }) {
  const roles = [
    { id: "student", label: "Student", desc: "Register your profile, browse drives, apply, and track results.", icon: GraduationCap },
    { id: "company", label: "Recruiter", desc: "Post a placement drive and review who applies.", icon: Building2 },
    { id: "admin", label: "Placement Office", desc: "Run the register — manage drives, shortlist, and confirm offers.", icon: ShieldCheck },
  ];
  return (
    <div className="pms-root min-h-screen flex items-center justify-center" style={{ backgroundColor: C.navyDeep }}>
      <div className="max-w-4xl w-full px-6 py-16 text-center">
        <div
          className="mx-auto rounded-full flex items-center justify-center mb-6"
          style={{ width: 64, height: 64, border: `2px solid ${C.goldSoft}` }}
        >
          <Stamp size={28} color={C.goldSoft} />
        </div>
        <h1 className="pms-display text-5xl mb-3" style={{ color: C.paper }}>
          The Placement Register
        </h1>
        <p className="mb-12" style={{ color: C.goldSoft, opacity: 0.85 }}>
          One ledger for students, recruiters, and the placement office — from job posting to signed offer.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {roles.map((r) => (
            <button
              key={r.id}
              onClick={() => onPick(r.id)}
              className="pms-btn text-left rounded-lg p-6"
              style={{ backgroundColor: C.paper, border: `1px solid ${C.gold}55` }}
            >
              <r.icon size={26} color={C.navy} />
              <div className="pms-display text-xl mt-3 mb-1" style={{ color: C.navy }}>
                {r.label}
              </div>
              <div className="text-sm" style={{ color: C.inkSoft }}>
                {r.desc}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   STUDENT VIEW
--------------------------------------------------------- */
function StudentView({ students, setStudents, drives, applications, setApplications, interviews, currentId, setCurrentId }) {
  const [form, setForm] = useState({ name: "", roll: "", branch: "CSE", cgpa: "", email: "", resume: "" });
  const [checkDriveId, setCheckDriveId] = useState("");
  const me = students.find((s) => s.id === currentId);

  function register(e) {
    e.preventDefault();
    if (!form.name || !form.roll || !form.cgpa || !form.email) return;
    const id = "S" + String(students.length + 1).padStart(3, "0");
    setStudents([...students, { id, ...form, cgpa: parseFloat(form.cgpa) }]);
    setCurrentId(id);
  }

  function apply(driveId) {
    if (applications.some((a) => a.studentId === me.id && a.driveId === driveId)) return;
    const id = "A" + String(applications.length + 1).padStart(3, "0");
    setApplications([...applications, { id, studentId: me.id, driveId, status: "Applied" }]);
  }

  if (!me) {
    return (
      <div className="max-w-md mx-auto">
        <Card>
          <div className="pms-display text-xl mb-1" style={{ color: C.navy }}>
            New Enrollment
          </div>
          <p className="text-sm mb-5" style={{ color: C.inkSoft }}>
            Register your profile to appear on the placement register.
          </p>
          <form onSubmit={register}>
            <Field label="Full name">
              <input className="pms-field" style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <Field label="Roll number">
              <input className="pms-field" style={inputStyle} value={form.roll} onChange={(e) => setForm({ ...form, roll: e.target.value })} />
            </Field>
            <Field label="Branch">
              <select className="pms-field" style={inputStyle} value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>
                {["CSE", "IT", "ECE", "MECH", "CIVIL"].map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </Field>
            <Field label="CGPA">
              <input className="pms-field" type="number" step="0.01" min="0" max="10" style={inputStyle} value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} />
            </Field>
            <Field label="Email">
              <input className="pms-field" type="email" style={inputStyle} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <Field label="Resume filename (optional)">
              <input className="pms-field" style={inputStyle} value={form.resume} onChange={(e) => setForm({ ...form, resume: e.target.value })} placeholder="my_resume.pdf" />
            </Field>
            <PrimaryButton type="submit" full>Register</PrimaryButton>
          </form>
          <div className="mt-4 text-xs" style={{ color: C.inkSoft }}>
            Already registered?{" "}
            <button className="underline" onClick={() => setCurrentId(students[0]?.id)}>
              Load {students[0]?.name || "a demo student"}
            </button>
          </div>
        </Card>
      </div>
    );
  }

  const myApps = applications.filter((a) => a.studentId === me.id);
  const eligible = drives.filter((d) => d.status === "Open" && me.cgpa >= d.minCgpa && d.branches.includes(me.branch));
  const others = drives.filter((d) => !eligible.includes(d));
  const myInterviews = interviews.filter((iv) => myApps.some((a) => a.id === iv.applicationId));
  const checkDrive = drives.find((d) => d.id === checkDriveId);
  const checkResult = checkDrive ? checkEligibility(me, checkDrive) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <Card>
          <div className="pms-display text-xl mb-1" style={{ color: C.navy }}>{me.name}</div>
          <div className="pms-mono text-xs mb-4" style={{ color: C.inkSoft }}>{me.roll} · {me.branch}</div>
          <div className="space-y-2 text-sm" style={{ color: C.ink }}>
            <div><span style={{ color: C.inkSoft }}>CGPA</span> — {me.cgpa}</div>
            <div><span style={{ color: C.inkSoft }}>Email</span> — {me.email}</div>
            <div><span style={{ color: C.inkSoft }}>Resume</span> — {me.resume || "not uploaded"}</div>
          </div>
        </Card>

        <Card style={{ marginTop: 20 }}>
          <div className="pms-display text-lg mb-3" style={{ color: C.navy }}>My Applications</div>
          {myApps.length === 0 && <div className="text-sm" style={{ color: C.inkSoft }}>No applications yet.</div>}
          <div className="space-y-3">
            {myApps.map((a) => {
              const d = drives.find((dd) => dd.id === a.driveId);
              return (
                <div key={a.id} className="flex items-center justify-between">
                  <div className="text-sm" style={{ color: C.ink }}>{d?.company} · {d?.role}</div>
                  <Seal status={a.status} />
                </div>
              );
            })}
          </div>
        </Card>

        <Card style={{ marginTop: 20 }}>
          <div className="pms-display text-lg mb-3 flex items-center gap-2" style={{ color: C.navy }}>
            <CalendarClock size={17} color={C.gold} /> My Interviews
          </div>
          {myInterviews.length === 0 && <div className="text-sm" style={{ color: C.inkSoft }}>No interviews scheduled yet.</div>}
          <div className="space-y-3">
            {myInterviews.map((iv) => {
              const app = myApps.find((a) => a.id === iv.applicationId);
              const d = drives.find((dd) => dd.id === app?.driveId);
              return (
                <div key={iv.id} style={{ borderTop: `1px solid ${C.line}`, paddingTop: 10 }}>
                  <div className="text-sm font-medium" style={{ color: C.ink }}>{d?.company} · {d?.role}</div>
                  <div className="pms-mono text-xs mt-1" style={{ color: C.inkSoft }}>{iv.date} at {iv.time}</div>
                  <div className="text-xs flex items-center gap-1 mt-1" style={{ color: C.inkSoft }}>
                    {iv.mode === "Online" ? <Video size={12} /> : <MapPin size={12} />} {iv.mode} · {iv.panel}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card style={{ marginTop: 20 }}>
          <div className="pms-display text-lg mb-3 flex items-center gap-2" style={{ color: C.navy }}>
            <ListChecks size={17} color={C.gold} /> Eligibility Checker
          </div>
          <select className="pms-field" style={inputStyle} value={checkDriveId} onChange={(e) => setCheckDriveId(e.target.value)}>
            <option value="">Choose a drive…</option>
            {drives.map((d) => (
              <option key={d.id} value={d.id}>{d.company} — {d.role}</option>
            ))}
          </select>
          {checkResult && (
            <div className="mt-4 space-y-2">
              {checkResult.checks.map((c, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  {c.pass ? <CheckCircle2 size={15} color={C.green} /> : <XCircle size={15} color={C.red} />}
                  <div>
                    <div style={{ color: C.ink }}>{c.label}</div>
                    <div className="pms-mono text-xs" style={{ color: C.inkSoft }}>{c.detail}</div>
                  </div>
                </div>
              ))}
              <div
                className="mt-3 rounded-md px-3 py-2 text-sm font-medium flex items-center gap-2"
                style={{ backgroundColor: checkResult.eligible ? C.greenBg : C.redBg, color: checkResult.eligible ? C.green : C.red }}
              >
                {checkResult.eligible ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                {checkResult.eligible ? "You are eligible for this drive." : "You do not meet all criteria for this drive."}
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div>
          <div className="pms-display text-lg mb-3" style={{ color: C.navy }}>Eligible Drives</div>
          <div className="space-y-3">
            {eligible.length === 0 && <div className="text-sm" style={{ color: C.inkSoft }}>No eligible drives right now.</div>}
            {eligible.map((d) => {
              const applied = myApps.some((a) => a.driveId === d.id);
              return (
                <Card key={d.id} className="pms-row">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="pms-display text-lg" style={{ color: C.navy }}>{d.role}</div>
                      <div className="text-sm mb-1" style={{ color: C.inkSoft }}>{d.company} · ₹{d.package} LPA · min CGPA {d.minCgpa}</div>
                      <div className="text-sm" style={{ color: C.ink }}>{d.description}</div>
                    </div>
                    {applied ? <Seal status="Applied" /> : <PrimaryButton onClick={() => apply(d.id)}>Apply</PrimaryButton>}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        <div>
          <div className="pms-display text-lg mb-3" style={{ color: C.navy }}>Other Drives</div>
          <div className="space-y-3">
            {others.map((d) => (
              <Card key={d.id} style={{ opacity: 0.6 }}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="pms-display text-lg" style={{ color: C.navy }}>{d.role}</div>
                    <div className="text-sm" style={{ color: C.inkSoft }}>
                      {d.company} · min CGPA {d.minCgpa} · {d.branches.join(", ")}
                    </div>
                  </div>
                  <Seal status={d.status === "Open" ? "Open" : "Closed"} />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   COMPANY VIEW
--------------------------------------------------------- */
function CompanyView({ drives, setDrives, applications, students }) {
  const [form, setForm] = useState({ company: "", role: "", package: "", minCgpa: "", branches: [], description: "" });
  const branchOptions = ["CSE", "IT", "ECE", "MECH", "CIVIL"];

  function toggleBranch(b) {
    setForm((f) => ({ ...f, branches: f.branches.includes(b) ? f.branches.filter((x) => x !== b) : [...f.branches, b] }));
  }

  function post(e) {
    e.preventDefault();
    if (!form.company || !form.role || !form.package || form.branches.length === 0) return;
    const id = "D" + String(drives.length + 1).padStart(3, "0");
    setDrives([...drives, { id, ...form, package: parseFloat(form.package), minCgpa: parseFloat(form.minCgpa || 0), status: "Open" }]);
    setForm({ company: form.company, role: "", package: "", minCgpa: "", branches: [], description: "" });
  }

  const myDrives = drives.filter((d) => d.company === form.company || drives.length);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div>
        <Card>
          <div className="pms-display text-xl mb-1" style={{ color: C.navy }}>Post a Drive</div>
          <p className="text-sm mb-5" style={{ color: C.inkSoft }}>New entries appear on the register immediately.</p>
          <form onSubmit={post}>
            <Field label="Company name">
              <input className="pms-field" style={inputStyle} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </Field>
            <Field label="Role title">
              <input className="pms-field" style={inputStyle} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            </Field>
            <Field label="Package (LPA)">
              <input className="pms-field" type="number" step="0.1" style={inputStyle} value={form.package} onChange={(e) => setForm({ ...form, package: e.target.value })} />
            </Field>
            <Field label="Minimum CGPA">
              <input className="pms-field" type="number" step="0.1" min="0" max="10" style={inputStyle} value={form.minCgpa} onChange={(e) => setForm({ ...form, minCgpa: e.target.value })} />
            </Field>
            <Field label="Eligible branches">
              <div className="flex flex-wrap gap-2">
                {branchOptions.map((b) => (
                  <button
                    type="button"
                    key={b}
                    onClick={() => toggleBranch(b)}
                    className="pms-mono text-xs px-3 py-1.5 rounded-full"
                    style={{
                      border: `1px solid ${C.navy}`,
                      backgroundColor: form.branches.includes(b) ? C.navy : "transparent",
                      color: form.branches.includes(b) ? C.goldSoft : C.navy,
                    }}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Description">
              <textarea className="pms-field" style={{ ...inputStyle, minHeight: 70 }} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
            <PrimaryButton type="submit" full>Post Drive</PrimaryButton>
          </form>
        </Card>
      </div>

      <div className="lg:col-span-2">
        <div className="pms-display text-lg mb-3" style={{ color: C.navy }}>All Posted Drives</div>
        <div className="space-y-3">
          {drives.map((d) => {
            const count = applications.filter((a) => a.driveId === d.id).length;
            const selected = applications.filter((a) => a.driveId === d.id && a.status === "Selected").length;
            return (
              <Card key={d.id} className="pms-row">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="pms-display text-lg" style={{ color: C.navy }}>{d.role} — {d.company}</div>
                    <div className="text-sm mb-1" style={{ color: C.inkSoft }}>
                      ₹{d.package} LPA · min CGPA {d.minCgpa} · {d.branches.join(", ")}
                    </div>
                    <div className="text-sm" style={{ color: C.ink }}>{d.description}</div>
                    <div className="pms-mono text-xs mt-2" style={{ color: C.inkSoft }}>
                      {count} applicant{count !== 1 ? "s" : ""} · {selected} selected
                    </div>
                  </div>
                  <Seal status={d.status} />
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   ADMIN VIEW
--------------------------------------------------------- */
function AdminView({ students, drives, setDrives, applications, setApplications, interviews, setInterviews }) {
  const [schedule, setSchedule] = useState({ applicationId: "", date: "", time: "", mode: "Online", panel: "", location: "" });
  const placedCount = new Set(applications.filter((a) => a.status === "Selected").map((a) => a.studentId)).size;
  const schedulable = applications.filter(
    (a) => (a.status === "Shortlisted" || a.status === "Selected") && !interviews.some((iv) => iv.applicationId === a.id)
  );

  function submitSchedule(e) {
    e.preventDefault();
    if (!schedule.applicationId || !schedule.date || !schedule.time || !schedule.panel) return;
    const id = "I" + String(interviews.length + 1).padStart(3, "0");
    setInterviews([...interviews, { id, ...schedule }]);
    setSchedule({ applicationId: "", date: "", time: "", mode: "Online", panel: "", location: "" });
  }
  const stats = [
    { label: "Students", value: students.length, icon: Users },
    { label: "Active Drives", value: drives.filter((d) => d.status === "Open").length, icon: Briefcase },
    { label: "Applications", value: applications.length, icon: Clock },
    { label: "Placed", value: placedCount, icon: TrendingUp },
  ];

  function setAppStatus(id, status) {
    setApplications(applications.map((a) => (a.id === id ? { ...a, status } : a)));
  }
  function toggleDrive(id) {
    setDrives(drives.map((d) => (d.id === id ? { ...d, status: d.status === "Open" ? "Closed" : "Open" } : d)));
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <s.icon size={18} color={C.gold} />
            <div className="pms-display text-3xl mt-2" style={{ color: C.navy }}>{s.value}</div>
            <div className="pms-mono text-xs" style={{ color: C.inkSoft }}>{s.label.toUpperCase()}</div>
          </Card>
        ))}
      </div>

      <div>
        <div className="pms-display text-lg mb-3" style={{ color: C.navy }}>Drives</div>
        <div className="overflow-x-auto rounded-lg" style={{ border: `1px solid ${C.line}` }}>
          <table className="w-full text-sm" style={{ backgroundColor: C.paper }}>
            <thead>
              <tr className="pms-mono text-xs text-left" style={{ color: C.inkSoft, backgroundColor: C.paperDeep }}>
                <th className="p-3">Company</th><th className="p-3">Role</th><th className="p-3">Package</th><th className="p-3">Min CGPA</th><th className="p-3">Status</th><th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {drives.map((d) => (
                <tr key={d.id} style={{ borderTop: `1px solid ${C.line}` }}>
                  <td className="p-3">{d.company}</td>
                  <td className="p-3">{d.role}</td>
                  <td className="p-3">₹{d.package} LPA</td>
                  <td className="p-3">{d.minCgpa}</td>
                  <td className="p-3"><Seal status={d.status} /></td>
                  <td className="p-3"><GhostButton onClick={() => toggleDrive(d.id)}>{d.status === "Open" ? "Close" : "Reopen"}</GhostButton></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div className="pms-display text-lg mb-3" style={{ color: C.navy }}>Applications</div>
        <div className="overflow-x-auto rounded-lg" style={{ border: `1px solid ${C.line}` }}>
          <table className="w-full text-sm" style={{ backgroundColor: C.paper }}>
            <thead>
              <tr className="pms-mono text-xs text-left" style={{ color: C.inkSoft, backgroundColor: C.paperDeep }}>
                <th className="p-3">Student</th><th className="p-3">Drive</th><th className="p-3">Status</th><th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => {
                const st = students.find((s) => s.id === a.studentId);
                const dr = drives.find((d) => d.id === a.driveId);
                return (
                  <tr key={a.id} style={{ borderTop: `1px solid ${C.line}` }}>
                    <td className="p-3">{st?.name} <span className="pms-mono text-xs" style={{ color: C.inkSoft }}>({st?.roll})</span></td>
                    <td className="p-3">{dr?.role} — {dr?.company}</td>
                    <td className="p-3"><Seal status={a.status} /></td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <GhostButton onClick={() => setAppStatus(a.id, "Shortlisted")}>Shortlist</GhostButton>
                        <GhostButton onClick={() => setAppStatus(a.id, "Selected")}>Select</GhostButton>
                        <GhostButton onClick={() => setAppStatus(a.id, "Rejected")}>Reject</GhostButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div className="pms-display text-lg mb-3 flex items-center gap-2" style={{ color: C.navy }}>
          <CalendarClock size={18} color={C.gold} /> Interview Scheduling
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <div className="pms-display text-base mb-3" style={{ color: C.navy }}>Schedule an Interview</div>
            {schedulable.length === 0 ? (
              <div className="text-sm" style={{ color: C.inkSoft }}>No shortlisted or selected candidates waiting to be scheduled.</div>
            ) : (
              <form onSubmit={submitSchedule}>
                <Field label="Candidate / Drive">
                  <select className="pms-field" style={inputStyle} value={schedule.applicationId} onChange={(e) => setSchedule({ ...schedule, applicationId: e.target.value })}>
                    <option value="">Choose…</option>
                    {schedulable.map((a) => {
                      const st = students.find((s) => s.id === a.studentId);
                      const dr = drives.find((d) => d.id === a.driveId);
                      return (
                        <option key={a.id} value={a.id}>
                          {st?.name} — {dr?.role} ({dr?.company})
                        </option>
                      );
                    })}
                  </select>
                </Field>
                <Field label="Date">
                  <input className="pms-field" type="date" style={inputStyle} value={schedule.date} onChange={(e) => setSchedule({ ...schedule, date: e.target.value })} />
                </Field>
                <Field label="Time">
                  <input className="pms-field" type="time" style={inputStyle} value={schedule.time} onChange={(e) => setSchedule({ ...schedule, time: e.target.value })} />
                </Field>
                <Field label="Mode">
                  <select className="pms-field" style={inputStyle} value={schedule.mode} onChange={(e) => setSchedule({ ...schedule, mode: e.target.value })}>
                    <option>Online</option>
                    <option>In-person</option>
                  </select>
                </Field>
                <Field label="Panel / Interviewer">
                  <input className="pms-field" style={inputStyle} value={schedule.panel} onChange={(e) => setSchedule({ ...schedule, panel: e.target.value })} placeholder="Panel A — HR & Tech Lead" />
                </Field>
                <Field label="Location / link">
                  <input className="pms-field" style={inputStyle} value={schedule.location} onChange={(e) => setSchedule({ ...schedule, location: e.target.value })} placeholder="Room 204 / video call link" />
                </Field>
                <PrimaryButton type="submit" full>Confirm Schedule</PrimaryButton>
              </form>
            )}
          </Card>

          <div className="lg:col-span-2">
            <div className="overflow-x-auto rounded-lg" style={{ border: `1px solid ${C.line}` }}>
              <table className="w-full text-sm" style={{ backgroundColor: C.paper }}>
                <thead>
                  <tr className="pms-mono text-xs text-left" style={{ color: C.inkSoft, backgroundColor: C.paperDeep }}>
                    <th className="p-3">Candidate</th><th className="p-3">Drive</th><th className="p-3">When</th><th className="p-3">Mode</th><th className="p-3">Panel</th>
                  </tr>
                </thead>
                <tbody>
                  {interviews.length === 0 && (
                    <tr><td className="p-3 text-sm" style={{ color: C.inkSoft }} colSpan={5}>No interviews scheduled yet.</td></tr>
                  )}
                  {interviews.map((iv) => {
                    const app = applications.find((a) => a.id === iv.applicationId);
                    const st = students.find((s) => s.id === app?.studentId);
                    const dr = drives.find((d) => d.id === app?.driveId);
                    return (
                      <tr key={iv.id} style={{ borderTop: `1px solid ${C.line}` }}>
                        <td className="p-3">{st?.name}</td>
                        <td className="p-3">{dr?.role} — {dr?.company}</td>
                        <td className="p-3 pms-mono text-xs">{iv.date} · {iv.time}</td>
                        <td className="p-3 flex items-center gap-1 text-xs">{iv.mode === "Online" ? <Video size={12} /> : <MapPin size={12} />} {iv.mode}</td>
                        <td className="p-3">{iv.panel}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="pms-display text-lg mb-3" style={{ color: C.navy }}>Student Register</div>
        <div className="overflow-x-auto rounded-lg" style={{ border: `1px solid ${C.line}` }}>
          <table className="w-full text-sm" style={{ backgroundColor: C.paper }}>
            <thead>
              <tr className="pms-mono text-xs text-left" style={{ color: C.inkSoft, backgroundColor: C.paperDeep }}>
                <th className="p-3">Name</th><th className="p-3">Roll No.</th><th className="p-3">Branch</th><th className="p-3">CGPA</th><th className="p-3">Placement</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => {
                const won = applications.find((a) => a.studentId === s.id && a.status === "Selected");
                const dr = won ? drives.find((d) => d.id === won.driveId) : null;
                return (
                  <tr key={s.id} style={{ borderTop: `1px solid ${C.line}` }}>
                    <td className="p-3">{s.name}</td>
                    <td className="p-3">{s.roll}</td>
                    <td className="p-3">{s.branch}</td>
                    <td className="p-3">{s.cgpa}</td>
                    <td className="p-3">
                      {won ? (
                        <span className="flex items-center gap-1" style={{ color: C.green }}>
                          <CheckCircle2 size={14} /> {dr?.company}
                        </span>
                      ) : (
                        <span className="flex items-center gap-1" style={{ color: C.inkSoft }}>
                          <XCircle size={14} /> Not placed
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   ROOT APP
--------------------------------------------------------- */
export default function PlacementManagementSystem() {
  const [role, setRole] = useState(null);
  const [students, setStudents] = useState(seedStudents);
  const [drives, setDrives] = useState(seedDrives);
  const [applications, setApplications] = useState(seedApplications);
  const [interviews, setInterviews] = useState(seedInterviews);
  const [currentStudentId, setCurrentStudentId] = useState(null);

  const roleLabels = { student: "STUDENT PORTAL", company: "RECRUITER PORTAL", admin: "PLACEMENT OFFICE" };

  return (
    <>
      {FONTS}
      {!role && <Landing onPick={setRole} />}
      {role === "student" && (
        <Shell roleLabel={roleLabels.student} onBack={() => setRole(null)}>
          <StudentView
            students={students}
            setStudents={setStudents}
            drives={drives}
            applications={applications}
            setApplications={setApplications}
            interviews={interviews}
            currentId={currentStudentId}
            setCurrentId={setCurrentStudentId}
          />
        </Shell>
      )}
      {role === "company" && (
        <Shell roleLabel={roleLabels.company} onBack={() => setRole(null)}>
          <CompanyView drives={drives} setDrives={setDrives} applications={applications} students={students} />
        </Shell>
      )}
      {role === "admin" && (
        <Shell roleLabel={roleLabels.admin} onBack={() => setRole(null)}>
          <AdminView
            students={students}
            drives={drives}
            setDrives={setDrives}
            applications={applications}
            setApplications={setApplications}
            interviews={interviews}
            setInterviews={setInterviews}
          />
        </Shell>
      )}
    </>
  );
}
