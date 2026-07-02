import { useState } from "react";
import { Star, MapPin, Wallet, Hotel, PenLine, ArrowRight, Check, Smartphone, ShieldCheck, X, Receipt } from "lucide-react";

const FONT_LINK_ID = "pinkapp-fonts";
if (typeof document !== "undefined" && !document.getElementById(FONT_LINK_ID)) {
  const link = document.createElement("link");
  link.id = FONT_LINK_ID;
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Work+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap";
  document.head.appendChild(link);
}

const INK = "#241221";
const PLUM = "#3a1930";
const BRASS = "#c9a24b";
const BRASS_SOFT = "#e8d8a8";
const CREAM = "#f6efe4";
const ROSE = "#d46a8f";

const HOTEL_WORDS_A = [
  "Meridian", "Savoy", "Kilima", "Baraza", "Serengeti", "Zawadi", "Amani", "Kasuku", "Waridi", "Jacaranda",
  "Cobalt", "Marula", "Nyota", "Baobab", "Coral", "Uzuri", "Fahari", "Ridgeview", "Ivory", "Solano",
  "Windsor", "Palmwood", "Equator", "Highland", "Delta", "Acacia", "Tembo", "Sabina", "Orchid", "Lumina",
  "Harbour", "Pemba", "Zenith", "Crescent", "Auberge", "Marina", "Rift", "Cascade", "Signet", "Everview",
  "Bahari", "Kilele", "Vantage", "Lakeview", "Regency", "Cinder", "Sundowner", "Aloe", "Beacon", "Whistler",
];
const HOTEL_WORDS_B = ["Grand", "Crest House", "Royale", "Suites", "Lodge", "Hotel & Spa", "Residency", "Court", "Palace", "Manor"];
const CITIES = ["Nairobi", "Mombasa", "Nakuru", "Lamu", "Kisumu", "Naivasha", "Malindi", "Eldoret", "Nanyuki", "Diani"];

const HOTELS = Array.from({ length: 50 }, (_, i) => {
  const name = `${HOTEL_WORDS_A[i]} ${HOTEL_WORDS_B[i % HOTEL_WORDS_B.length]}`;
  const city = CITIES[i % CITIES.length];
  return {
    id: `h${i + 1}`,
    name,
    city,
    // Placeholder stock photos for demo purposes only — swap for real, licensed
    // property photos (or ones hotels upload themselves) before this goes live.
    img: `https://picsum.photos/seed/pinkapp-hotel-${i + 1}/480/320`,
    rate: (4 + ((i * 7) % 10) / 10).toFixed(1) * 1,
    reviews: 60 + ((i * 37) % 900),
  };
});

const REWARD_PER_REVIEW = 140; // KES, demo credit

function KeyCard({ children, tone = "brass" }) {
  const accent = tone === "brass" ? BRASS : ROSE;
  return (
    <div
      className="relative overflow-hidden rounded-xl border"
      style={{ background: PLUM, borderColor: "rgba(201,162,75,0.35)" }}
    >
      <div
        className="absolute right-0 top-0 h-full w-2"
        style={{
          backgroundImage: `repeating-linear-gradient(to bottom, ${accent} 0 6px, transparent 6px 12px)`,
          opacity: 0.6,
        }}
      />
      <div className="p-4 pr-6">{children}</div>
    </div>
  );
}

function Stars({ value, onChange, size = 20 }) {
  const Tag = onChange ? "button" : "span";
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <Tag
          key={n}
          {...(onChange ? { type: "button", onClick: () => onChange(n) } : {})}
          aria-label={`${n} star`}
          className={onChange ? "cursor-pointer" : "cursor-default"}
        >
          <Star
            size={size}
            fill={n <= value ? BRASS : "none"}
            stroke={n <= value ? BRASS : "#8a7a86"}
            strokeWidth={1.5}
          />
        </Tag>
      ))}
    </div>
  );
}

export default function PinkApp() {
  const [tab, setTab] = useState("hotels");
  const [reviews, setReviews] = useState([]);
  const [balance, setBalance] = useState(0);
  const [txns, setTxns] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [showPayout, setShowPayout] = useState(false);
  const [phone, setPhone] = useState("");
  const [payoutStage, setPayoutStage] = useState("form"); // form | pushing | success
  const [toast, setToast] = useState(null);

  function flashToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }

  function submitReview() {
    if (!selectedHotel || rating === 0 || text.trim().length < 10) {
      flashToast("Pick a hotel, a rating, and write at least a sentence.");
      return;
    }
    const entry = {
      id: `r${Date.now()}`,
      hotel: selectedHotel.name,
      rating,
      text: text.trim(),
      credit: REWARD_PER_REVIEW,
      date: new Date(),
    };
    setReviews((r) => [entry, ...r]);
    setBalance((b) => b + REWARD_PER_REVIEW);
    setTxns((t) => [
      { id: entry.id, kind: "earn", label: `Review · ${selectedHotel.name}`, amount: REWARD_PER_REVIEW, date: entry.date },
      ...t,
    ]);
    setSelectedHotel(null);
    setRating(0);
    setText("");
    flashToast(`KSh ${REWARD_PER_REVIEW} credited to your wallet`);
    setTab("wallet");
  }

  function openPayout() {
    if (balance <= 0) {
      flashToast("Write a review first to build up a balance.");
      return;
    }
    setPhone("");
    setPayoutStage("form");
    setShowPayout(true);
  }

  function runPayout() {
    if (!/^0(7|1)\d{8}$/.test(phone)) {
      flashToast("Enter a valid Safaricom-style number, e.g. 0712345678.");
      return;
    }
    setPayoutStage("pushing");
    setTimeout(() => {
      setPayoutStage("success");
      setTxns((t) => [
        { id: `p${Date.now()}`, kind: "payout", label: `M-Pesa payout to ${phone}`, amount: -balance, date: new Date() },
        ...t,
      ]);
      setBalance(0);
    }, 2200);
  }

  return (
    <div className="min-h-screen w-full" style={{ background: INK, color: CREAM, fontFamily: "'Work Sans', sans-serif" }}>
      <style>{`
        .display { font-family: 'Fraunces', serif; }
        .mono { font-family: 'JetBrains Mono', monospace; }
      `}</style>

      {/* Demo banner */}
      <div
        className="w-full px-4 py-2 text-center text-xs tracking-wide"
        style={{ background: BRASS, color: INK }}
      >
        <span className="font-semibold">DEMO MODE</span> — sandbox only. No real money moves. Payouts go to whatever
        number you enter, never a fixed account, and nothing is ever deducted to "unlock" a withdrawal.
      </div>

      {/* Header */}
      <header className="px-6 pt-8 pb-6 flex items-center justify-between max-w-5xl mx-auto">
        <div className="flex items-center gap-3">
          <div
            className="h-10 w-10 rounded-full flex items-center justify-center"
            style={{ background: ROSE }}
          >
            <Hotel size={18} color={INK} />
          </div>
          <div>
            <div className="display text-2xl leading-none" style={{ color: BRASS_SOFT }}>
              pink<span style={{ color: ROSE }}>app</span>
            </div>
            <div className="text-[11px] tracking-widest uppercase opacity-60">Hotel review rewards — demo build</div>
          </div>
        </div>
        <nav className="flex gap-1 rounded-full p-1" style={{ background: "rgba(255,255,255,0.06)" }}>
          {[
            { id: "hotels", label: "Hotels", icon: Hotel },
            { id: "write", label: "Write review", icon: PenLine },
            { id: "wallet", label: "Wallet", icon: Wallet },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition"
              style={{
                background: tab === id ? BRASS : "transparent",
                color: tab === id ? INK : CREAM,
                fontWeight: tab === id ? 600 : 400,
              }}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-5xl mx-auto px-6 pb-24">
        {tab === "hotels" && (
          <section>
            <h1 className="display text-4xl mb-2" style={{ color: CREAM }}>
              Grand hotels, reviewed by guests.
            </h1>
            <p className="opacity-70 max-w-xl mb-8">
              Pick a hotel you've stayed at. Every honest review earns wallet credit — no essays required, just
              real detail.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              {HOTELS.map((h) => (
                <button
                  key={h.id}
                  onClick={() => {
                    setSelectedHotel(h);
                    setTab("write");
                  }}
                  className="text-left rounded-xl overflow-hidden border transition hover:-translate-y-0.5"
                  style={{ background: PLUM, borderColor: "rgba(201,162,75,0.25)" }}
                >
                  <img
                    src={h.img}
                    alt={`${h.name} exterior`}
                    className="w-full h-36 object-cover"
                    loading="lazy"
                  />
                  <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="display text-lg" style={{ color: BRASS_SOFT }}>{h.name}</span>
                    <span className="mono text-xs opacity-60 flex items-center gap-1">
                      <MapPin size={12} /> {h.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-4">
                    <Stars value={Math.round(h.rate)} />
                    <span className="mono text-xs opacity-60">{h.rate} · {h.reviews} reviews</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm" style={{ color: ROSE }}>
                    Write a review <ArrowRight size={14} />
                  </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {tab === "write" && (
          <section className="max-w-lg">
            <h1 className="display text-3xl mb-1" style={{ color: CREAM }}>Write a review</h1>
            <p className="opacity-60 text-sm mb-6">Earn KSh {REWARD_PER_REVIEW} credit, added straight to your wallet.</p>

            <div className="space-y-5">
              <div>
                <label className="text-xs uppercase tracking-widest opacity-60 block mb-2">Hotel</label>
                <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto pr-1">
                  {HOTELS.map((h) => (
                    <button
                      type="button"
                      key={h.id}
                      onClick={() => setSelectedHotel(h)}
                      className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full text-sm border"
                      style={{
                        borderColor: "rgba(201,162,75,0.4)",
                        background: selectedHotel?.id === h.id ? BRASS : "transparent",
                        color: selectedHotel?.id === h.id ? INK : CREAM,
                      }}
                    >
                      <img src={h.img} alt="" className="w-6 h-6 rounded-full object-cover" />
                      {h.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs uppercase tracking-widest opacity-60 block mb-2">Rating</label>
                <Stars value={rating} onChange={setRating} size={26} />
              </div>

              <div>
                <label className="text-xs uppercase tracking-widest opacity-60 block mb-2">Your review</label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={5}
                  placeholder="How was the room, the staff, the breakfast..."
                  className="w-full rounded-lg p-3 text-sm outline-none"
                  style={{ background: PLUM, color: CREAM, border: "1px solid rgba(201,162,75,0.3)" }}
                />
              </div>

              <ul className="space-y-1.5 text-xs">
                {[
                  { done: !!selectedHotel, label: "Choose a hotel" },
                  { done: rating > 0, label: "Give it a star rating" },
                  { done: text.trim().length >= 10, label: "Write at least a sentence (10+ characters)" },
                ].map((r) => (
                  <li key={r.label} className="flex items-center gap-2" style={{ opacity: r.done ? 1 : 0.55 }}>
                    <span
                      className="flex items-center justify-center rounded-full flex-shrink-0"
                      style={{
                        width: 16,
                        height: 16,
                        background: r.done ? BRASS : "transparent",
                        border: r.done ? "none" : "1px solid rgba(201,162,75,0.5)",
                      }}
                    >
                      {r.done && <Check size={11} color={INK} />}
                    </span>
                    {r.label}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={submitReview}
                className="w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
                style={{ background: ROSE, color: INK }}
              >
                Submit review <Check size={16} />
              </button>
            </div>
          </section>
        )}

        {tab === "wallet" && (
          <section>
            <div className="flex items-end justify-between mb-6 flex-wrap gap-4">
              <div>
                <div className="text-xs uppercase tracking-widest opacity-60 mb-1">Wallet balance</div>
                <div className="display text-5xl" style={{ color: BRASS_SOFT }}>
                  KSh {balance.toLocaleString()}
                </div>
              </div>
              <button
                onClick={openPayout}
                className="flex items-center gap-2 px-5 py-3 rounded-lg font-semibold"
                style={{ background: BRASS, color: INK }}
              >
                <Smartphone size={16} /> Request M-Pesa payout
              </button>
            </div>

            <div
              className="rounded-lg p-3 mb-8 text-xs flex items-start gap-2"
              style={{ background: "rgba(201,162,75,0.1)", border: "1px solid rgba(201,162,75,0.25)" }}
            >
              <ShieldCheck size={16} style={{ color: BRASS }} className="mt-0.5 flex-shrink-0" />
              <span className="opacity-80">
                No withdrawal fee, ever. In a real deployment, payouts would be funded by participating hotels
                and sent via Safaricom's Daraja API directly to the guest's own number — never routed through a
                fixed personal account.
              </span>
            </div>

            <h2 className="text-xs uppercase tracking-widest opacity-60 mb-3">Activity</h2>
            {txns.length === 0 && (
              <p className="opacity-50 text-sm">No activity yet — write a review to earn your first credit.</p>
            )}
            <div className="grid sm:grid-cols-2 gap-3">
              {txns.map((t) => (
                <KeyCard key={t.id} tone={t.kind === "earn" ? "brass" : "rose"}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="mono text-[10px] uppercase tracking-widest opacity-60">
                      {t.kind === "earn" ? "Review credit" : "Payout"}
                    </span>
                    <Receipt size={14} style={{ color: t.kind === "earn" ? BRASS : ROSE }} />
                  </div>
                  <div className="text-sm mb-2">{t.label}</div>
                  <div className="flex items-center justify-between">
                    <span className="mono text-[11px] opacity-50">
                      {t.date.toLocaleDateString()} {t.date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <span className="mono text-sm font-semibold" style={{ color: t.amount > 0 ? BRASS_SOFT : ROSE }}>
                      {t.amount > 0 ? "+" : ""}
                      {t.amount.toLocaleString()}
                    </span>
                  </div>
                </KeyCard>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Payout modal */}
      {showPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
          <div className="w-full max-w-sm rounded-xl p-6 relative" style={{ background: PLUM, border: "1px solid rgba(201,162,75,0.3)" }}>
            <button className="absolute top-4 right-4 opacity-60" onClick={() => setShowPayout(false)}>
              <X size={18} />
            </button>

            {payoutStage === "form" && (
              <div>
                <h3 className="display text-xl mb-1" style={{ color: BRASS_SOFT }}>Send to M-Pesa</h3>
                <p className="text-xs opacity-60 mb-5">
                  Sandbox STK push · KSh {balance.toLocaleString()} · no fee deducted
                </p>
                <label className="text-xs uppercase tracking-widest opacity-60 block mb-2">Your phone number</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0712345678"
                  className="w-full rounded-lg p-3 mb-4 text-sm outline-none mono"
                  style={{ background: INK, color: CREAM, border: "1px solid rgba(201,162,75,0.3)" }}
                />
                <button
                  type="button"
                  onClick={runPayout}
                  className="w-full py-3 rounded-lg font-semibold"
                  style={{ background: BRASS, color: INK }}
                >
                  Send STK push
                </button>
              </div>
            )}

            {payoutStage === "pushing" && (
              <div className="text-center py-6">
                <div
                  className="h-12 w-12 rounded-full mx-auto mb-4 animate-spin"
                  style={{ border: `3px solid rgba(201,162,75,0.25)`, borderTopColor: BRASS }}
                />
                <p className="text-sm opacity-80">Sending prompt to {phone}…</p>
                <p className="text-xs opacity-50 mt-1">(simulated — sandbox mode)</p>
              </div>
            )}

            {payoutStage === "success" && (
              <div className="text-center py-4">
                <div
                  className="h-12 w-12 rounded-full mx-auto mb-4 flex items-center justify-center"
                  style={{ background: BRASS }}
                >
                  <Check size={22} color={INK} />
                </div>
                <h3 className="display text-lg mb-1" style={{ color: BRASS_SOFT }}>Payout simulated</h3>
                <p className="text-xs opacity-60 mb-5">
                  In production this confirms once Safaricom's Daraja API returns a success callback.
                </p>
                <button
                  onClick={() => setShowPayout(false)}
                  className="w-full py-2.5 rounded-lg text-sm font-semibold"
                  style={{ background: "rgba(255,255,255,0.08)", color: CREAM }}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-full text-sm shadow-lg z-50"
          style={{ background: BRASS, color: INK }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
