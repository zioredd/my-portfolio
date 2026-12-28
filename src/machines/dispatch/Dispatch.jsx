import { useCallback, useRef, useState } from "react";
import { useCopy } from "../../lib/i18n.jsx";
import { prefersStill, useCanvas } from "../../lib/motion.js";
import Button, { Choice } from "../../ui/Button.jsx";
import { CELL, createCity, move, nearest } from "./city.js";
import s from "./Dispatch.module.css";

const copy = {
  en: {
    map: "A city map with moving drivers. Tap it to request a ride.",
    idle: "Tap anywhere on the map to ask for a ride.",
    found: (r) => `Looked at ${r.looked.toLocaleString("en")} of ${r.free.toLocaleString("en")} free drivers and found the nearest. ${r.drivers.toLocaleString("en")} are on the road.`,
    here: "Your driver is here.", none: "No free driver in the city. Add more.",
    fleet: "Drivers on the road", spot: "Request from a random corner",
    free: "Free", busy: "On a trip", searched: "Searched",
    note: "A simulated city, but the search is real: a grid index walked outwards ring by ring, the idea behind a geospatial index such as PostGIS.",
  },
  am: {
    map: "የሚንቀሳቀሱ ሾፌሮች ያሉበት የከተማ ካርታ። ጉዞ ለመጠየቅ ይንኩት።",
    idle: "ጉዞ ለመጠየቅ ካርታው ላይ ማንኛውም ቦታ ይንኩ።",
    found: (r) => `ከ${r.free.toLocaleString("en")} ነፃ ሾፌሮች ውስጥ ${r.looked.toLocaleString("en")}ን ብቻ አይቶ ቅርቡን አገኘ። በአጠቃላይ ${r.drivers.toLocaleString("en")} በመንገድ ላይ ናቸው።`,
    here: "ሾፌርዎ ደርሷል።", none: "በከተማው ነፃ ሾፌር የለም። ተጨማሪ ያክሉ።",
    fleet: "በመንገድ ላይ ያሉ ሾፌሮች", spot: "ከዘፈቀደ ቦታ ጠይቅ",
    free: "ነፃ", busy: "በጉዞ ላይ", searched: "የተፈለገበት",
    note: "ከተማው ማስመሰያ ነው፣ ፍለጋው ግን እውነተኛ ነው፦ በፍርግርግ መረጃ ጠቋሚ ከመሃል ወደ ውጭ ቀለበት በቀለበት ይፈልጋል፤ እንደ PostGIS ያሉ የጂኦስፓሻል ጠቋሚዎች ሐሳብም ይኸው ነው።",
  },
};

export default function Dispatch() {
  const c = useCopy(copy);
  const [fleet, setFleet] = useState(400);
  const [result, setResult] = useState(null);
  const [arrived, setArrived] = useState(false);
  const world = useRef({ city: null, ride: null, fleet: 400 });

  const [ref, wake] = useCanvas((ctx, { w, h, dt, now }) => {
    const m = world.current;
    if (!m.city || Math.abs(m.city.w - w) > 2 || Math.abs(m.city.h - h) > 2 || m.fleet !== m.city.cars.length) {
      m.city = createCity(w, h, m.fleet);
      m.ride = null;
    }
    const still = prefersStill();
    // With reduced motion the city holds still and the driver just appears.
    if (!still) move(m.city, dt);
    else if (m.ride) Object.assign(m.ride.car, { x: m.ride.x, y: m.ride.y, job: { ...m.ride.car.job, arrived: true } });

    ctx.fillStyle = "#0b2b26";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#12403a";
    for (let x = 0; x <= w; x += CELL / 2) ctx.fillRect(x - 0.5, 0, x % (CELL * 3) ? 1 : 5, h);
    for (let y = 0; y <= h; y += CELL / 2) ctx.fillRect(0, y - 0.5, w, y % (CELL * 3) ? 1 : 5);

    const ride = m.ride;
    if (ride) {
      const age = still ? 9 : (now - ride.at) / 1000;
      const shown = age / 0.09;
      for (const { i, j, r } of ride.visited) {
        if (r > shown) continue;
        ctx.globalAlpha = Math.max(0.16, 0.75 - (shown - r) * 0.05);
        ctx.fillStyle = "#f6a9c8";
        ctx.fillRect(i * CELL + 1, j * CELL + 1, CELL - 2, CELL - 2);
      }
      ctx.globalAlpha = 1;
    }

    const size = m.fleet > 3000 ? 2.4 : m.fleet > 1000 ? 3.6 : 6;
    for (const free of [false, true]) {
      ctx.fillStyle = free ? "#ffc60b" : "#4f7d72";
      for (const car of m.city.cars) if (car.free === free) ctx.fillRect(car.x - size / 2, car.y - size / 2, size, size);
    }

    if (ride) {
      const { x, y, car } = ride;
      if (!ride.done) {
        ctx.strokeStyle = "#ff5a36";
        ctx.lineWidth = 4;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(car.x, car.y);
        ctx.lineTo(x, car.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      ctx.fillStyle = "#ff5a36";
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#f1f4ec";
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#ffc60b";
      ctx.strokeStyle = "#0b2b26";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(car.x - 9, car.y - 9, 18, 18, 4);
      ctx.fill();
      ctx.stroke();
      if (car.job?.arrived && !ride.done) {
        ride.done = true;
        setArrived(true);
      }
    }
    return !still;
  });

  const request = useCallback(
    (x, y) => {
      const m = world.current;
      if (!m.city) return;
      if (m.ride) {
        // The last trip is over; put that driver back on the street.
        m.ride.car.job = null;
        m.ride.car.free = true;
      }
      const hit = nearest(m.city, x, y);
      setArrived(false);
      if (!hit.car) {
        m.ride = null;
        setResult({ none: true });
        return;
      }
      const free = m.city.cars.filter((k) => k.free).length;
      hit.car.job = { x, y };
      hit.car.free = false;
      m.ride = { x, y, car: hit.car, visited: hit.visited, at: performance.now(), done: false };
      setResult({ looked: hit.looked, free, drivers: m.city.cars.length });
      wake();
    },
    [wake],
  );

  return (
    <div className={s.dispatch}>
      <canvas
        ref={ref}
        className={s.map}
        role="img"
        aria-label={c.map}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          request(e.clientX - r.left, e.clientY - r.top);
        }}
      />
      <div className={s.console}>
        <p className={s.result} aria-live="polite">
          {!result ? c.idle : result.none ? c.none : c.found(result)} {arrived ? <b>{c.here}</b> : null}
        </p>
        <div className={s.controls}>
          <div>
            <p>{c.fleet}</p>
            <Choice
              small
              label={c.fleet}
              value={fleet}
              onChange={(n) => {
                setFleet(n);
                world.current.fleet = n;
                setResult(null);
                setArrived(false);
                wake();
              }}
              options={[40, 400, 2000, 8000].map((n) => ({ value: n, label: n.toLocaleString("en") }))}
            />
          </div>
          <Button
            onClick={() => {
              const { w, h } = world.current.city ?? { w: 0, h: 0 };
              request(w * (0.12 + Math.random() * 0.76), h * (0.12 + Math.random() * 0.76));
            }}
          >
            {c.spot}
          </Button>
        </div>
        <ul className={s.key}>
          <li data-k="free">{c.free}</li>
          <li data-k="busy">{c.busy}</li>
          <li data-k="searched">{c.searched}</li>
        </ul>
        <p className={s.note}>{c.note}</p>
      </div>
    </div>
  );
}
