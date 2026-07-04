/**
 * ==========================================
 * Clínica Dental Morales - Application Logic
 * ==========================================
 *
 * Este archivo contiene toda la lógica de la aplicación
 * de agendamiento de citas dentales.
 *
 * NOTA: Este archivo usa React 18 con Babel Standalone.
 * Código JavaScript puro (sin JSX precompilado).
 *
 * Requiere: React 18, ReactDOM 18, Babel (cargados desde CDN)
 */

// ── Constants ──────────────────────────────────────────────
const ADMIN_USERS = [
  { username: "dr.morales", password: "clinica2026" },
  { username: "recepcion",  password: "turno1234"   },
];

const DAYS   = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio",
                "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

const TIME_SLOTS = [
  "09:00","09:30","10:00","10:30","11:00","11:30",
  "12:00","14:00","14:30","15:00","15:30","16:00","16:30","17:00",
];

const UNAVAILABLE = {
  "2026-07-08": ["09:00","10:00","14:00"],
  "2026-07-10": ["11:00","11:30","15:00","15:30"],
  "2026-07-15": ["09:30","12:00"],
  "2026-07-17": ["10:00","10:30","16:00"],
};

const SERVICE_TYPES = [
  { id:"revision",      label:"Revisión general",       desc:"Diagnóstico y radiografía inicial",       duration:"30 min", dot:"#c45e2a" },
  { id:"limpieza",      label:"Limpieza dental",        desc:"Profilaxis y eliminación de sarro",       duration:"45 min", dot:"#2d5016" },
  { id:"blanqueamiento",label:"Blanqueamiento",         desc:"Tratamiento estético con luz LED",        duration:"60 min", dot:"#4a7c35" },
  { id:"extraccion",    label:"Extracción / Endodoncia",desc:"Cirugía menor o tratamiento de conducto", duration:"60 min", dot:"#8b4513" },
];

const SERVICE_BADGE_BG = {
  revision:       "rgba(196,94,42,0.12)",
  limpieza:       "rgba(45,80,22,0.10)",
  blanqueamiento: "rgba(74,124,53,0.12)",
  extraccion:     "rgba(139,69,19,0.12)",
};

const SERVICE_BADGE_COLOR = {
  revision:       "#c45e2a",
  limpieza:       "#2d5016",
  blanqueamiento: "#4a7c35",
  extraccion:     "#8b4513",
};

const MOCK_APPOINTMENTS = [
  { id:"1", name:"Ana García Martínez",    email:"ana.garcia@gmail.com",   phone:"55 1234 5678", notes:"Primera visita. Refiere dolor leve en molar inferior derecho.", service:"revision",       date:"2026-07-07", time:"09:00", status:"confirmada" },
  { id:"2", name:"Carlos Mendoza López",   email:"cmendoza@correo.com",    phone:"55 9876 5432", notes:"",                                                               service:"limpieza",       date:"2026-07-07", time:"10:30", status:"confirmada" },
  { id:"3", name:"Lucía Herrera Vidal",    email:"luciah@mail.mx",         phone:"55 2233 4455", notes:"Alérgica a la penicilina. Favor de anotar en expediente.",       service:"blanqueamiento", date:"2026-07-08", time:"09:30", status:"pendiente"  },
  { id:"4", name:"Roberto Sandoval Torres",email:"rsandoval@empresa.net",  phone:"55 6677 8899", notes:"Trae radiografías previas de otra clínica.",                    service:"extraccion",     date:"2026-07-09", time:"12:00", status:"confirmada" },
  { id:"5", name:"María Fernanda Cruz",    email:"mfcruz@gmail.com",       phone:"55 1122 3344", notes:"Requiere factura a nombre de su empresa.",                       service:"limpieza",       date:"2026-07-10", time:"14:00", status:"cancelada"  },
  { id:"6", name:"Jorge Estrada Ríos",     email:"jorge.e@hotmail.com",    phone:"55 5566 7788", notes:"Dolor intenso en muela del juicio. Posible extracción.",         service:"extraccion",     date:"2026-07-14", time:"10:00", status:"pendiente"  },
  { id:"7", name:"Sofía Delgado Paredes",  email:"sofiadelgado@correo.mx", phone:"55 9900 1122", notes:"",                                                               service:"revision",       date:"2026-07-14", time:"16:30", status:"confirmada" },
  { id:"8", name:"Andrés Villanueva Ramos",email:"a.villanueva@mail.com",  phone:"55 3344 5566", notes:"Seguimiento post blanqueamiento realizado el mes pasado.",       service:"blanqueamiento", date:"2026-07-17", time:"09:00", status:"pendiente"  },
];

// ── Helpers ────────────────────────────────────────────────
function getDaysInMonth(y, m)  { return new Date(y, m + 1, 0).getDate(); }
function getFirstDay(y, m)     { return new Date(y, m, 1).getDay(); }
function fmtDate(y, m, d)      { return `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`; }

function isPast(y, m, d) {
  const today = new Date();
  const dt = new Date(y, m, d);
  dt.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return dt < today;
}

function humanDate(s) {
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return `${DAYS[dt.getDay()]}, ${dt.getDate()} de ${MONTHS[dt.getMonth()]}`;
}

// ── SVG Icons ────────────────────────────────────────────────
const ICONS = {
  smile:      ["M8 14s1.5 2 4 2 4-2 4-2","M9 9h.01","M15 9h.01","M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12z"],
  calendar:   ["M8 2v4","M16 2v4","M3 8h18","M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z"],
  list:       ["M3 12h.01","M3 18h.01","M3 6h.01","M8 12h13","M8 18h13","M8 6h13"],
  lock:       ["M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z","M7 11V7a5 5 0 0 1 10 0v4"],
  logout:     ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"],
  user:       ["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2","M12 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"],
  mail:       ["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z","M22 6l-10 7L2 6"],
  phone:      "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z",
  msg:        ["M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"],
  check:      ["M22 11.08V12a10 10 0 1 1-5.93-9.14","M22 4 12 14.01l-3-3"],
  clock:      ["M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2z","M12 6v6l4 2"],
  chevL:      "M15 18l-6-6 6-6",
  chevR:      "M9 18l6-6-6-6",
  search:     ["M21 21l-4.35-4.35","M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"],
  filter:     "M22 3H2l8 9.46V19l4 2v-8.54L22 3z",
  eye:        ["M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z","M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"],
  eyeOff:     ["M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24","M1 1l22 22"],
};

// ── Icon Component ─────────────────────────────────────────────
function Icon(props) {
  const { d, size = 16, strokeWidth = 1.8 } = props;
  return React.createElement("svg", {
    width: size, height: size, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", strokeWidth: strokeWidth, strokeLinecap: "round", strokeLinejoin: "round"
  }, Array.isArray(d)
    ? d.map((p, i) => React.createElement("path", { key: i, d: p }))
    : React.createElement("path", { d: d }));
}

// ── Field Component ────────────────────────────────────────────
function Field(props) {
  const { label, error, children } = props;
  return React.createElement("div", null,
    React.createElement("label", {
      style: {
        display: "block", fontSize: "0.875rem", fontWeight: 500,
        color: "var(--foreground)", marginBottom: "0.4rem"
      }
    }, label),
    children,
    error && React.createElement("p", {
      style: { fontSize: "0.75rem", color: "var(--destructive)", marginTop: "0.25rem" }
    }, error)
  );
}

// ── Input with Icon Component ──────────────────────────────────
function InputIcon(props) {
  const { icon, children } = props;
  return React.createElement("div", { style: { position: "relative" } },
    React.createElement("span", {
      style: {
        position: "absolute", left: "0.75rem", top: "50%",
        transform: "translateY(-50%)", color: "var(--muted-foreground)"
      }
    }, React.createElement(Icon, { d: icon, size: 15 })),
    children
  );
}

// ── Main App Component ─────────────────────────────────────────
function App() {
  const today = new Date();
  const [appView, setAppView] = React.useState("booking");
  const [viewYear, setViewYear] = React.useState(today.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(today.getMonth());
  const [selDate, setSelDate] = React.useState(null);
  const [selTime, setSelTime] = React.useState(null);
  const [selService, setSelService] = React.useState("revision");
  const [step, setStep] = React.useState("select");
  const [form, setForm] = React.useState({ name: "", email: "", phone: "", notes: "" });
  const [errors, setErrors] = React.useState({});
  const [appts, setAppts] = React.useState(MOCK_APPOINTMENTS);
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [showLogin, setShowLogin] = React.useState(false);
  const [loginForm, setLoginForm] = React.useState({ username: "", password: "" });
  const [loginErr, setLoginErr] = React.useState("");
  const [showPwd, setShowPwd] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [filterSt, setFilterSt] = React.useState("todas");
  const [filterDate, setFilterDate] = React.useState("");
  const [expandedId, setExpandedId] = React.useState(null);

  // Computed values
  const todayStr = fmtDate(today.getFullYear(), today.getMonth(), today.getDate());
  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDay(viewYear, viewMonth);

  // Navigation
  const prevMonth = () => viewMonth === 0
    ? (setViewMonth(11), setViewYear(y => y - 1))
    : setViewMonth(m => m - 1);

  const nextMonth = () => viewMonth === 11
    ? (setViewMonth(0), setViewYear(y => y + 1))
    : setViewMonth(m => m + 1);

  function selectDay(day) {
    const d = fmtDate(viewYear, viewMonth, day);
    if (isPast(viewYear, viewMonth, day)) return;
    setSelDate(d);
    setSelTime(null);
  }

  const unavail = selDate ? (UNAVAILABLE[selDate] ?? []) : [];
  const booked = selDate ? appts.filter(a => a.date === selDate && a.status !== "cancelada").map(a => a.time) : [];
  const slots = TIME_SLOTS.filter(t => !unavail.includes(t) && !booked.includes(t));
  const svcObj = SERVICE_TYPES.find(s => s.id === selService);
  const parsedDate = selDate ? humanDate(selDate) + ` de ${viewYear}` : "";

  // Validation
  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = "El nombre es requerido";
    if (!form.email.trim()) e.email = "El correo es requerido";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Correo inválido";
    if (!form.phone.trim()) e.phone = "El teléfono es requerido";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    setAppts(prev => [...prev, {
      id: String(Date.now()), ...form,
      service: selService, date: selDate, time: selTime, status: "pendiente"
    }]);
    setStep("confirm");
  }

  function reset() {
    setSelDate(null); setSelTime(null);
    setForm({ name: "", email: "", phone: "", notes: "" });
    setErrors({}); setStep("select");
  }

  function updateStatus(id, status) {
    setAppts(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  }

  function handleLogin(e) {
    e.preventDefault();
    const ok = ADMIN_USERS.find(u => u.username === loginForm.username.trim() && u.password === loginForm.password);
    if (ok) {
      setIsAdmin(true); setShowLogin(false); setAppView("staff");
      setLoginForm({ username: "", password: "" }); setLoginErr("");
    } else { setLoginErr("Usuario o contraseña incorrectos."); }
  }

  function handleLogout() { setIsAdmin(false); setAppView("booking"); }
  function openStaff() { isAdmin ? setAppView("staff") : (setShowLogin(true), setLoginErr("")); }

  // Stats
  const todayCount = appts.filter(a => a.date === todayStr && a.status !== "cancelada").length;
  const pendingCount = appts.filter(a => a.status === "pendiente").length;
  const totalCount = appts.filter(a => a.status !== "cancelada").length;

  // Filtered appointments
  const filteredAppts = appts
    .filter(a => {
      if (filterSt !== "todas" && a.status !== filterSt) return false;
      if (filterDate && a.date !== filterDate) return false;
      const q = search.toLowerCase();
      if (q && !a.name.toLowerCase().includes(q) && !a.email.toLowerCase().includes(q) && !a.phone.includes(q)) return false;
      return true;
    })
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  // Styles
  const cardStyle = { background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius)" };
  const inputStyle = {
    width: "100%", padding: "0.6rem 0.75rem", background: "var(--input-bg)",
    border: "1px solid var(--border)", borderRadius: "var(--radius)",
    fontSize: "0.875rem", color: "var(--foreground)", outline: "none"
  };
  const btnPrimary = {
    background: "var(--primary)", color: "var(--primary-foreground)",
    border: "none", borderRadius: "var(--radius)", padding: "0.65rem 1.25rem",
    fontSize: "0.875rem", fontWeight: 500, cursor: "pointer"
  };
  const btnSecondary = {
    background: "transparent", color: "var(--foreground)",
    border: "1px solid var(--border)", borderRadius: "var(--radius)",
    padding: "0.65rem 1.25rem", fontSize: "0.875rem", cursor: "pointer"
  };

  // Main render
  return React.createElement("div", {
    style: { minHeight: "100vh", background: "var(--background)", fontFamily: "'DM Sans', sans-serif" }
  },
    React.createElement("header", {
      style: {
        borderBottom: "1px solid var(--border)", background: "var(--card)",
        padding: "0.85rem 1.5rem", display: "flex", alignItems: "center",
        justifyContent: "space-between", gap: "1rem"
      }
    },
      // Logo
      React.createElement("div", { style: { display: "flex", alignItems: "center", gap: "0.75rem", flexShrink: 0 } },
        React.createElement("div", {
          style: {
            width: 36, height: 36, borderRadius: "50%", background: "var(--primary)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "var(--primary-foreground)"
          }
        }, React.createElement(Icon, { d: ICONS.smile, size: 17 })),
        React.createElement("div", null,
          React.createElement("div", {
            style: { fontFamily: "'Playfair Display', serif", fontSize: "1rem", fontWeight: 400, lineHeight: 1.2 }
          }, "Clínica Dental Morales"),
          React.createElement("div", { style: { fontSize: "0.7rem", color: "var(--muted-foreground)" } }, "Tu sonrisa, nuestra prioridad")
        )
      ),
      // Nav
      React.createElement("div", {
        style: { display: "flex", background: "var(--secondary)", borderRadius: "var(--radius)", padding: "0.25rem", gap: "0.25rem" }
      },
        [
          { view: "booking", icon: ICONS.calendar, label: "Agendar cita" },
          { view: "staff", icon: isAdmin ? ICONS.list : ICONS.lock, label: "Panel de turno", badge: isAdmin && pendingCount > 0 ? pendingCount : null }
        ].map(({ view, icon, label, badge }) =>
          React.createElement("button", {
            key: view, onClick: () => view === "staff" ? openStaff() : setAppView(view),
            style: {
              display: "flex", alignItems: "center", gap: "0.4rem",
              padding: "0.4rem 0.85rem", borderRadius: "calc(var(--radius) - 2px)",
              fontSize: "0.8125rem", cursor: "pointer", border: "none",
              background: appView === view ? "var(--card)" : "transparent",
              color: appView === view ? "var(--foreground)" : "var(--muted-foreground)",
              fontWeight: appView === view ? 500 : 400,
              boxShadow: appView === view ? "0 1px 3px rgba(0,0,0,0.08)" : "none"
            }
          },
            React.createElement(Icon, { d: icon, size: 14 }), label,
            badge && React.createElement("span", {
              style: {
                background: "var(--accent)", color: "var(--accent-foreground)",
                fontSize: "0.7rem", padding: "0.1rem 0.4rem", borderRadius: "999px",
                fontFamily: "'DM Mono', monospace"
              }
            }, badge)
          )
        )
      ),
      // Right
      React.createElement("div", { style: { display: "flex", alignItems: "center", gap: "1rem", flexShrink: 0 } },
        isAdmin && React.createElement("button", {
          onClick: handleLogout,
          style: { display: "flex", alignItems: "center", gap: "0.35rem", background: "none", border: "none",
            fontSize: "0.75rem", color: "var(--muted-foreground)", cursor: "pointer" }
        }, React.createElement(Icon, { d: ICONS.logout, size: 13 }), "Cerrar sesión"),
        React.createElement("span", { style: { fontSize: "0.75rem", color: "var(--muted-foreground)" } },
          today.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })
        )
      )
    ),
    React.createElement("main", { style: { maxWidth: 960, margin: "0 auto", padding: "2.5rem 1rem" } },
      appView === "booking" ? renderBookingView() : renderStaffView()
    ),
    showLogin && renderLoginModal()
  );

  // Booking view render
  function renderBookingView() {
    return React.createElement(React.Fragment, null,
      React.createElement("div", { style: { marginBottom: "2.5rem" } },
        React.createElement("h1", {
          style: { fontFamily: "'Playfair Display', serif", fontSize: "2.25rem", fontWeight: 400,
            color: "var(--foreground)", marginBottom: "0.5rem" }
        }, "Agenda tu cita dental"),
        React.createElement("p", { style: { color: "var(--muted-foreground)", fontSize: "0.9375rem" } },
          "Selecciona el tratamiento, fecha y horario. Te confirmamos por correo de inmediato."
        )
      ),
      // Progress
      React.createElement("div", { style: { display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "2.5rem", flexWrap: "wrap" } },
        ["select", "form", "confirm"].map((key, i) =>
          React.createElement("div", { key: key, style: { display: "flex", alignItems: "center", gap: "0.75rem" } },
            React.createElement("span", {
              style: {
                fontSize: "0.8125rem", fontWeight: 500,
                color: step === key ? "var(--primary)" : "var(--muted-foreground)",
                textDecoration: (step === "form" && i === 0) || (step === "confirm" && i < 2) ? "line-through" : "none"
              }
            }, [["1. Tratamiento y fecha", "2. Tus datos", "3. Confirmación"][i]]),
            i < 2 && React.createElement("div", { style: { width: 32, height: 1, background: "var(--border)" } })
          )
        )
      ),
      // Step content
      step === "select" ? renderSelectStep() : step === "form" ? renderFormStep() : renderConfirmStep()
    );
  }

  function renderSelectStep() {
    return React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 340px", gap: "1.5rem", flexWrap: "wrap" } },
      // Services & Calendar column
      React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: "1.5rem" } },
        // Services
        React.createElement("div", { style: { ...cardStyle, padding: "1.5rem" } },
          React.createElement("h2", {
            style: { fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 400,
              color: "var(--foreground)", marginBottom: "1rem" }
          }, "Tipo de tratamiento"),
          React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" } },
            SERVICE_TYPES.map(svc =>
              React.createElement("button", {
                key: svc.id, onClick: () => setSelService(svc.id),
                style: {
                  textAlign: "left", padding: "1rem", borderRadius: "var(--radius)", cursor: "pointer",
                  border: selService === svc.id ? "1px solid var(--primary)" : "1px solid var(--border)",
                  background: selService === svc.id ? "rgba(45,80,22,0.06)" : "transparent",
                  transition: "all 0.15s"
                }
              },
                React.createElement("div", { style: { width: 8, height: 8, borderRadius: "50%", background: svc.dot, marginBottom: "0.75rem" } }),
                React.createElement("div", { style: { fontSize: "0.875rem", fontWeight: 500, color: "var(--foreground)" } }, svc.label),
                React.createElement("div", { style: { fontSize: "0.75rem", color: "var(--muted-foreground)", marginTop: "0.2rem" } }, svc.desc),
                React.createElement("div", { style: { fontSize: "0.75rem", color: "var(--muted-foreground)", marginTop: "0.5rem", fontFamily: "'DM Mono', monospace" } }, svc.duration)
              )
            )
          )
        ),
        // Calendar
        renderCalendar()
      ),
      // Time slots column
      React.createElement("div", { style: { ...cardStyle, padding: "1.5rem", alignSelf: "start" } },
        React.createElement("h2", {
          style: { fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 400,
            color: "var(--foreground)", marginBottom: "0.25rem" }
        }, "Horario disponible"),
        !selDate
          ? React.createElement("div", { style: { textAlign: "center", padding: "3rem 0" } },
              React.createElement("div", { style: { color: "var(--muted-foreground)", marginBottom: "0.75rem", display: "flex", justifyContent: "center" } },
                React.createElement(Icon, { d: ICONS.clock, size: 28 })),
              React.createElement("p", { style: { fontSize: "0.875rem", color: "var(--muted-foreground)" } },
                "Selecciona un día en el calendario para ver los horarios."
              )
            )
          : renderTimeSlots()
      )
    );
  }

  function renderCalendar() {
    return React.createElement("div", { style: { ...cardStyle, padding: "1.5rem" } },
      React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" } },
        React.createElement("h2", {
          style: { fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 400,
            color: "var(--foreground)" }
        }, MONTHS[viewMonth], viewYear),
        React.createElement("div", { style: { display: "flex", gap: "0.25rem" } },
          [{ fn: prevMonth, d: ICONS.chevL }, { fn: nextMonth, d: ICONS.chevR }].map(({ fn, d }, i) =>
            React.createElement("button", {
              key: i, onClick: fn,
              style: {
                width: 32, height: 32, borderRadius: "var(--radius)", border: "none",
                background: "transparent", color: "var(--muted-foreground)", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center"
              }
            }, React.createElement(Icon, { d, size: 16 }))
          )
        )
      ),
      // Day headers
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", marginBottom: "0.5rem" } },
        DAYS.map(d =>
          React.createElement("div", {
            key: d, style: { textAlign: "center", fontSize: "0.7rem", color: "var(--muted-foreground)",
              fontFamily: "'DM Mono', monospace", padding: "0.25rem 0" }
          }, d)
        )
      ),
      // Day cells
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: "2px" } },
        Array.from({ length: firstDay }).map((_, i) => React.createElement("div", { key: `e${i}` })),
        Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const date = fmtDate(viewYear, viewMonth, day);
          const past = isPast(viewYear, viewMonth, day);
          const isSel = selDate === date;
          const isToday = date === todayStr;
          const hasPartial = !!UNAVAILABLE[date];
          return React.createElement("button", {
            key: day, disabled: past, onClick: () => selectDay(day),
            style: {
              position: "relative", aspectRatio: "1", display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: "0.8125rem", borderRadius: "var(--radius)",
              border: isToday && !isSel ? "1px solid rgba(45,80,22,0.4)" : "1px solid transparent",
              background: isSel ? "var(--primary)" : "transparent",
              color: isSel ? "var(--primary-foreground)" : past ? "rgba(122,110,95,0.35)" : "var(--foreground)",
              cursor: past ? "default" : "pointer", fontWeight: (isSel || isToday) ? 500 : 400,
              transition: "background 0.12s"
            }
          }, day, hasPartial && !past && !isSel && React.createElement("span", {
            style: {
              position: "absolute", bottom: 3, left: "50%", transform: "translateX(-50%)",
              width: 5, height: 5, borderRadius: "50%", background: "var(--accent)"
            }
          }));
        })
      ),
      React.createElement("div", { style: { display: "flex", gap: "1rem", marginTop: "1rem", paddingTop: "1rem",
        borderTop: "1px solid var(--border)" } },
        React.createElement("span", { style: { display: "flex", alignItems: "center", gap: "0.4rem",
          fontSize: "0.75rem", color: "var(--muted-foreground)" } },
          React.createElement("span", { style: { width: 8, height: 8, borderRadius: "50%", background: "var(--accent)", display: "inline-block" } }),
          "Disponibilidad parcial"
        )
      )
    );
  }

  function renderTimeSlots() {
    return React.createElement(React.Fragment, null,
      React.createElement("p", { style: { fontSize: "0.875rem", color: "var(--muted-foreground)", marginBottom: "1.25rem" } }, parsedDate),
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" } },
        slots.map(slot =>
          React.createElement("button", {
            key: slot, onClick: () => setSelTime(slot),
            style: {
              padding: "0.6rem", borderRadius: "var(--radius)", fontSize: "0.875rem",
              fontFamily: "'DM Mono', monospace", cursor: "pointer", transition: "all 0.12s",
              border: selTime === slot ? "1px solid var(--primary)" : "1px solid var(--border)",
              background: selTime === slot ? "var(--primary)" : "transparent",
              color: selTime === slot ? "var(--primary-foreground)" : "var(--foreground)"
            }
          }, slot)
        )
      ),
      slots.length === 0 && React.createElement("p", {
        style: { textAlign: "center", padding: "2rem 0", fontSize: "0.875rem", color: "var(--muted-foreground)" }
      }, "Sin horarios disponibles este día."),
      selTime && React.createElement("div", { style: { marginTop: "1.5rem", paddingTop: "1.25rem", borderTop: "1px solid var(--border)" } },
        React.createElement("div", { style: { fontSize: "0.7rem", color: "var(--muted-foreground)", textTransform: "uppercase",
          letterSpacing: "0.08em", marginBottom: "0.75rem" } }, "Resumen"),
        [["Tratamiento", svcObj.label], ["Duración", svcObj.duration], ["Fecha", parsedDate], ["Hora", selTime]]
          .map(([k, v]) => React.createElement("div", {
            key: k, style: { display: "flex", justifyContent: "space-between", marginBottom: "0.5rem", fontSize: "0.875rem" }
          },
            React.createElement("span", { style: { color: "var(--muted-foreground)" } }, k),
            React.createElement("span", {
              style: { color: "var(--foreground)", fontWeight: k === "Tratamiento" ? 500 : 400,
                fontFamily: (k === "Duración" || k === "Hora") ? "'DM Mono', monospace" : "inherit" }
            }, v)
          )),
        React.createElement("button", { onClick: () => setStep("form"), style: { ...btnPrimary, width: "100%", marginTop: "1.25rem" } }, "Continuar →")
      )
    );
  }

  function renderFormStep() {
    return React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 300px", gap: "1.5rem", flexWrap: "wrap" } },
      React.createElement("div", { style: { ...cardStyle, padding: "2rem" } },
        React.createElement("h2", {
          style: { fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 400,
            color: "var(--foreground)", marginBottom: "1.5rem" }
        }, "Datos del paciente"),
        React.createElement(Field, { label: "Nombre completo", error: errors.name },
          React.createElement(InputIcon, { icon: ICONS.user },
            React.createElement("input", {
              value: form.name, onChange: e => setForm(f => ({ ...f, name: e.target.value })),
              placeholder: "Ana García Martínez", style: inputStyle
            })
          )
        ),
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1.25rem" } },
          React.createElement(Field, { label: "Correo electrónico", error: errors.email },
            React.createElement(InputIcon, { icon: ICONS.mail },
              React.createElement("input", {
                type: "email", value: form.email, onChange: e => setForm(f => ({ ...f, email: e.target.value })),
                placeholder: "ana@ejemplo.com", style: inputStyle
              })
            )
          ),
          React.createElement(Field, { label: "Teléfono", error: errors.phone },
            React.createElement(InputIcon, { icon: ICONS.phone },
              React.createElement("input", {
                type: "tel", value: form.phone, onChange: e => setForm(f => ({ ...f, phone: e.target.value })),
                placeholder: "55 1234 5678", style: inputStyle
              })
            )
          )
        ),
        React.createElement("div", { style: { marginTop: "1.25rem" } },
          React.createElement("label", {
            style: { display: "block", fontSize: "0.875rem", fontWeight: 500,
              color: "var(--foreground)", marginBottom: "0.4rem" }
          }, "Motivo o notas",
            React.createElement("span", { style: { fontWeight: 400, color: "var(--muted-foreground)" } }, "(opcional)")),
          React.createElement("div", { style: { position: "relative" } },
            React.createElement("span", { style: { position: "absolute", left: "0.75rem", top: "0.7rem", color: "var(--muted-foreground)" } },
              React.createElement(Icon, { d: ICONS.msg, size: 15 })),
            React.createElement("textarea", {
              value: form.notes, onChange: e => setForm(f => ({ ...f, notes: e.target.value })),
              rows: 4, placeholder: "Alergias a medicamentos, dolor, u otra información relevante.",
              style: { ...inputStyle, paddingLeft: "2.2rem", paddingTop: "0.6rem", resize: "none" }
            })
          )
        ),
        React.createElement("div", { style: { display: "flex", gap: "0.75rem", marginTop: "2rem" } },
          React.createElement("button", { onClick: () => setStep("select"), style: btnSecondary }, "← Atrás"),
          React.createElement("button", { onClick: handleSubmit, style: { ...btnPrimary, flex: 1 } }, "Confirmar cita")
        )
      ),
      // Summary
      React.createElement("div", { style: { ...cardStyle, padding: "1.5rem", alignSelf: "start" } },
        React.createElement("div", { style: { fontSize: "0.7rem", color: "var(--muted-foreground)", textTransform: "uppercase",
          letterSpacing: "0.08em", marginBottom: "1rem" } }, "Resumen de cita"),
        React.createElement("div", { style: { fontSize: "0.875rem", fontWeight: 500, color: "var(--foreground)" } }, svcObj.label),
        React.createElement("div", { style: { fontSize: "0.75rem", color: "var(--muted-foreground)" } }, svcObj.desc),
        React.createElement("div", { style: { fontSize: "0.75rem", fontFamily: "'DM Mono', monospace", color: "var(--muted-foreground)", marginTop: "0.25rem" } }, svcObj.duration),
        React.createElement("div", { style: { height: 1, background: "var(--border)", margin: "1rem 0" } }),
        React.createElement("div", { style: { fontSize: "0.75rem", color: "var(--muted-foreground)", marginBottom: "0.25rem" } }, "Fecha"),
        React.createElement("div", { style: { fontSize: "0.875rem", color: "var(--foreground)", marginBottom: "0.75rem" } }, parsedDate),
        React.createElement("div", { style: { fontSize: "0.75rem", color: "var(--muted-foreground)", marginBottom: "0.25rem" } }, "Hora"),
        React.createElement("div", { style: { fontSize: "0.875rem", color: "var(--foreground)", fontFamily: "'DM Mono', monospace" } }, selTime)
      )
    );
  }

  function renderConfirmStep() {
    return React.createElement("div", { style: { maxWidth: 520, margin: "0 auto" } },
      React.createElement("div", { style: { ...cardStyle, padding: "2.5rem", textAlign: "center" } },
        React.createElement("div", {
          style: { width: 56, height: 56, borderRadius: "50%", background: "rgba(45,80,22,0.1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "var(--primary)", margin: "0 auto 1.25rem" }
        }, React.createElement(Icon, { d: ICONS.check, size: 28 })),
        React.createElement("h2", {
          style: { fontFamily: "'Playfair Display', serif", fontSize: "1.875rem", fontWeight: 400,
            color: "var(--foreground)", marginBottom: "0.5rem" }
        }, "¡Cita agendada!"),
        React.createElement("p", { style: { fontSize: "0.875rem", color: "var(--muted-foreground)", marginBottom: "2rem" } },
          "Enviamos la confirmación a ", React.createElement("strong", { style: { color: "var(--foreground)" } }, form.email), ". Te recordamos un día antes al ", form.phone, "."
        ),
        React.createElement("div", {
          style: { background: "rgba(232,223,208,0.5)", borderRadius: "var(--radius)",
            padding: "1.25rem", textAlign: "left", marginBottom: "1.25rem" }
        },
          [["Paciente", form.name], ["Tratamiento", svcObj.label], ["Fecha", parsedDate],
            ["Hora", selTime], ["Duración aprox.", svcObj.duration]]
            .map(([k, v], i) => React.createElement("div", { key: k },
              i > 0 && React.createElement("div", { style: { height: 1, background: "var(--border)", margin: "0.5rem 0" } }),
              React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: "0.875rem" } },
                React.createElement("span", { style: { color: "var(--muted-foreground)" } }, k),
                React.createElement("span", { style: { color: "var(--foreground)", fontWeight: k === "Paciente" ? 500 : 400 } }, v)
              )
            ))
        ),
        React.createElement("p", { style: { fontSize: "0.75rem", color: "var(--muted-foreground)", marginBottom: "1.25rem" } },
          "Para cancelar o reprogramar llama al ", React.createElement("strong", null, "55 8800 1234"), " con 24 h de anticipación."
        ),
        React.createElement("button", { onClick: reset, style: { ...btnSecondary, width: "100%", borderColor: "var(--primary)", color: "var(--primary)" } },
          "Agendar otra cita")
      )
    );
  }

  function renderStaffView() {
    return React.createElement(React.Fragment, null,
      React.createElement("div", { style: { marginBottom: "2rem" } },
        React.createElement("h1", {
          style: { fontFamily: "'Playfair Display', serif", fontSize: "2.25rem", fontWeight: 400,
            color: "var(--foreground)", marginBottom: "0.5rem" }
        }, "Panel de turno"),
        React.createElement("p", { style: { color: "var(--muted-foreground)" } },
          "Citas del consultorio — gestiona, confirma o cancela.")
      ),
      // Stats
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginBottom: "2rem" } },
        [{ label: "Citas hoy", value: todayCount, hi: false },
          { label: "Pendientes de confirmar", value: pendingCount, hi: pendingCount > 0 },
          { label: "Total activas", value: totalCount, hi: false }]
          .map(s => React.createElement("div", {
            key: s.label, style: { ...cardStyle, padding: "1.25rem",
              borderColor: s.hi ? "rgba(196,94,42,0.3)" : "var(--border)" }
          },
            React.createElement("div", { style: { fontSize: "0.7rem", color: "var(--muted-foreground)", textTransform: "uppercase",
              letterSpacing: "0.08em", marginBottom: "0.5rem" } }, s.label),
            React.createElement("div", {
              style: { fontSize: "1.875rem", fontFamily: "'Playfair Display', serif",
                color: s.hi ? "var(--accent)" : "var(--foreground)" }
            }, s.value)
          ))
      ),
      // Filters
      React.createElement("div", { style: { ...cardStyle, padding: "1rem", marginBottom: "1rem",
        display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" } },
        React.createElement("div", { style: { position: "relative", flex: 1, minWidth: 200 } },
          React.createElement("span", { style: { position: "absolute", left: "0.65rem", top: "50%", transform: "translateY(-50%)",
            color: "var(--muted-foreground)" } }, React.createElement(Icon, { d: ICONS.search, size: 14 })),
          React.createElement("input", {
            value: search, onChange: e => setSearch(e.target.value),
            placeholder: "Buscar por nombre, correo o teléfono…", style: { ...inputStyle, paddingLeft: "2rem" }
          })
        ),
        React.createElement("div", { style: { display: "flex", alignItems: "center", gap: "0.25rem" } },
          React.createElement("span", { style: { color: "var(--muted-foreground)", marginRight: "0.25rem" } },
            React.createElement(Icon, { d: ICONS.filter, size: 13 })),
          ["todas", "pendiente", "confirmada", "cancelada"].map(f =>
            React.createElement("button", {
              key: f, onClick: () => setFilterSt(f), style: {
                padding: "0.35rem 0.75rem", borderRadius: "var(--radius)", border: "none",
                fontSize: "0.75rem", fontWeight: 500, cursor: "pointer", textTransform: "capitalize",
                background: filterSt === f ? "var(--primary)" : "transparent",
                color: filterSt === f ? "var(--primary-foreground)" : "var(--muted-foreground)"
              }
            }, f)
          )
        ),
        React.createElement("div", { style: { display: "flex", alignItems: "center", gap: "0.5rem" } },
          React.createElement("input", {
            type: "date", value: filterDate, onChange: e => setFilterDate(e.target.value),
            style: { ...inputStyle, paddingLeft: "0.75rem", width: "auto" }
          }),
          filterDate && React.createElement("button", { onClick: () => setFilterDate(""),
            style: { background: "none", border: "none", fontSize: "0.75rem",
              color: "var(--muted-foreground)", cursor: "pointer" } }, "Limpiar")
        )
      ),
      // List
      filteredAppts.length === 0
        ? React.createElement("div", { style: { ...cardStyle, padding: "3rem", textAlign: "center" } },
            React.createElement("div", { style: { color: "var(--muted-foreground)", display: "flex", justifyContent: "center", marginBottom: "0.75rem" } },
              React.createElement(Icon, { d: ICONS.list, size: 28 })),
            React.createElement("p", { style: { fontSize: "0.875rem", color: "var(--muted-foreground)" } },
              "No hay citas que coincidan con los filtros.")
          )
        : React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: "0.5rem" } },
            filteredAppts.map(appt => {
              const svc = SERVICE_TYPES.find(s => s.id === appt.service);
              const isExp = expandedId === appt.id;
              const stBg = appt.status === "confirmada" ? "rgba(45,80,22,0.1)"
                         : appt.status === "pendiente" ? "rgba(196,94,42,0.12)" : "var(--muted)";
              const stColor = appt.status === "confirmada" ? "var(--primary)"
                           : appt.status === "pendiente" ? "var(--accent)" : "var(--muted-foreground)";
              return React.createElement("div", {
                key: appt.id, style: { ...cardStyle, opacity: appt.status === "cancelada" ? 0.55 : 1, overflow: "hidden" }
              },
                React.createElement("button", {
                  onClick: () => setExpandedId(isExp ? null : appt.id),
                  style: { width: "100%", textAlign: "left", padding: "1rem 1.25rem",
                    display: "flex", alignItems: "center", gap: "1rem",
                    background: "none", border: "none", cursor: "pointer" }
                },
                  React.createElement("span", { style: { width: 52, fontFamily: "'DM Mono', monospace",
                    fontSize: "0.875rem", color: "var(--foreground)", flexShrink: 0 } }, appt.time),
                  React.createElement("span", { style: { width: 140, fontSize: "0.75rem", color: "var(--muted-foreground)",
                    flexShrink: 0 } }, humanDate(appt.date)),
                  React.createElement("div", { style: { flex: 1, minWidth: 0 } },
                    React.createElement("div", { style: { fontSize: "0.875rem", fontWeight: 500, color: "var(--foreground)",
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, appt.name),
                    React.createElement("div", { style: { fontSize: "0.75rem", color: "var(--muted-foreground)",
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, appt.phone, " · ", appt.email)
                  ),
                  React.createElement("span", { style: { padding: "0.2rem 0.65rem", borderRadius: "999px", fontSize: "0.75rem", fontWeight: 500,
                    background: SERVICE_BADGE_BG[appt.service], color: SERVICE_BADGE_COLOR[appt.service], flexShrink: 0 } }, svc.label),
                  React.createElement("span", { style: { padding: "0.2rem 0.65rem", borderRadius: "999px", fontSize: "0.75rem", fontWeight: 500,
                    background: stBg, color: stColor, textTransform: "capitalize", flexShrink: 0,
                    textDecoration: appt.status === "cancelada" ? "line-through" : "none" } }, appt.status),
                  React.createElement("span", { style: { color: "var(--muted-foreground)", flexShrink: 0,
                    transform: isExp ? "rotate(90deg)" : "none", transition: "transform 0.15s" } },
                    React.createElement(Icon, { d: ICONS.chevR, size: 14 }))
                ),
                isExp && React.createElement("div", { style: { padding: "0 1.25rem 1.25rem", borderTop: "1px solid var(--border)" } },
                  React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem",
                    margin: "1rem 0" } },
                    React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.875rem" } },
                      [["Fecha", humanDate(appt.date) + " " + appt.date.slice(0, 4)],
                        ["Hora", appt.time],
                        ["Tratamiento", svc.label + " · " + svc.duration],
                        ["Correo", appt.email],
                        ["Teléfono", appt.phone]]
                        .map(([k, v]) => React.createElement("div", { key: k, style: { display: "flex", gap: "0.5rem" } },
                          React.createElement("span", { style: { color: "var(--muted-foreground)", width: 90, flexShrink: 0 } }, k),
                          React.createElement("span", { style: { color: "var(--foreground)" } }, v)
                        ))
                    ),
                    React.createElement("div", null,
                      React.createElement("div", { style: { fontSize: "0.7rem", color: "var(--muted-foreground)", textTransform: "uppercase",
                        letterSpacing: "0.08em", marginBottom: "0.5rem" } }, "Notas del paciente"),
                      appt.notes
                        ? React.createElement("p", { style: { fontSize: "0.875rem", color: "var(--foreground)",
                          background: "rgba(232,223,208,0.45)", borderRadius: "var(--radius)",
                          padding: "0.75rem" } }, appt.notes)
                        : React.createElement("p", { style: { fontSize: "0.875rem", color: "var(--muted-foreground)", fontStyle: "italic" } }, "Sin notas.")
                    )
                  ),
                  appt.status !== "cancelada" && React.createElement("div", { style: { display: "flex", gap: "0.5rem", flexWrap: "wrap" } },
                    appt.status === "pendiente" && React.createElement("button", { onClick: () => updateStatus(appt.id, "confirmada"),
                      style: btnPrimary }, "Confirmar cita"),
                    appt.status === "confirmada" && React.createElement("button", { onClick: () => updateStatus(appt.id, "pendiente"),
                      style: btnSecondary }, "Marcar como pendiente"),
                    React.createElement("button", { onClick: () => updateStatus(appt.id, "cancelada"),
                      style: { ...btnSecondary, borderColor: "rgba(184,60,42,0.35)", color: "var(--destructive)" } }, "Cancelar cita")
                  )
                )
              );
            })
        )
    );
  }

  function renderLoginModal() {
    if (!showLogin) return null;
    return React.createElement("div", {
      style: { position: "fixed", inset: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "rgba(28,43,26,0.25)", backdropFilter: "blur(4px)" }
    },
      React.createElement("div", { style: { ...cardStyle, width: "100%", maxWidth: 380, margin: "0 1rem", padding: "2rem",
        boxShadow: "0 20px 60px rgba(0,0,0,0.12)" } },
        React.createElement("div", {
          style: { width: 48, height: 48, borderRadius: "50%", background: "rgba(45,80,22,0.1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "var(--primary)", margin: "0 auto 1.25rem" }
        }, React.createElement(Icon, { d: ICONS.lock, size: 20 })),
        React.createElement("h2", {
          style: { fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 400,
            color: "var(--foreground)", textAlign: "center", marginBottom: "0.25rem" }
        }, "Acceso del personal"),
        React.createElement("p", { style: { fontSize: "0.8125rem", color: "var(--muted-foreground)", textAlign: "center", marginBottom: "1.5rem" } },
          "Solo personal autorizado de la clínica."),
        React.createElement("form", { onSubmit: handleLogin },
          React.createElement(Field, { label: "Usuario" },
            React.createElement(InputIcon, { icon: ICONS.user },
              React.createElement("input", {
                autoFocus: true, value: loginForm.username,
                onChange: e => setLoginForm(f => ({ ...f, username: e.target.value })),
                placeholder: "nombre de usuario", style: inputStyle
              })
            )
          ),
          React.createElement("div", { style: { marginTop: "1rem" } },
            React.createElement("label", {
              style: { display: "block", fontSize: "0.875rem", fontWeight: 500,
                color: "var(--foreground)", marginBottom: "0.4rem" }
            }, "Contraseña"),
            React.createElement("div", { style: { position: "relative" } },
              React.createElement("span", { style: { position: "absolute", left: "0.75rem", top: "50%",
                transform: "translateY(-50%)", color: "var(--muted-foreground)" } },
                React.createElement(Icon, { d: ICONS.lock, size: 14 })),
              React.createElement("input", {
                type: showPwd ? "text" : "password", value: loginForm.password,
                onChange: e => setLoginForm(f => ({ ...f, password: e.target.value })),
                placeholder: "••••••••", style: { ...inputStyle, paddingRight: "2.5rem" }
              }),
              React.createElement("button", { type: "button", onClick: () => setShowPwd(v => !v),
                style: { position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer" } },
                React.createElement(Icon, { d: showPwd ? ICONS.eyeOff : ICONS.eye, size: 14 })
              )
            )
          ),
          loginErr && React.createElement("p", { style: { fontSize: "0.75rem", color: "var(--destructive)", marginTop: "0.5rem" } }, loginErr),
          React.createElement("div", { style: { display: "flex", gap: "0.75rem", marginTop: "1.5rem" } },
            React.createElement("button", { type: "button", onClick: () => { setShowLogin(false); setLoginErr(""); },
              style: { ...btnSecondary, flex: 1 } }, "Cancelar"),
            React.createElement("button", { type: "submit", style: { ...btnPrimary, flex: 1 } }, "Ingresar")
          )
        )
      )
    );
  }
}

// ── Mount ─────────────────────────────────────────────────────
// App will auto-mount when DOM is ready and React is available
document.addEventListener('DOMContentLoaded', function() {
  if (window.React && window.ReactDOM) {
    const root = ReactDOM.createRoot(document.getElementById("root"));
    root.render(React.createElement(App));
  }
});