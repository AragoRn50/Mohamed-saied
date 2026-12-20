"use client";
import { useState, useRef } from "react";
import {
  Motorbike,
  Store,
  Layers,
  Plus,
  Minus,
  Maximize2,
  Minimize2,
  LocateFixed,
  Navigation,
  MapPin,
} from "lucide-react";
import {
  State,
  T,
  Order,
  position,
  center,
  districts,
  districtsAr,
} from "./model";
const highways = [
  "M-10 118 Q90 160 182 164 L280 188 410 170 555 182 645 156 830 54",
  "M-10 315 L120 258 280 266 442 253 573 218 728 223 820 198",
  "M43 -10 L90 120 155 245 225 421",
  "M630 -10 L592 86 539 172 539 259 652 425",
  "M-10 46 Q145 59 226 97 L346 142 512 100 826 374",
  "M510 -10 L477 119 454 240 464 423",
  "M765 -10 L704 114 712 246 771 430",
  "M-20 213 L170 215 228 203 M418 327 L587 302 821 326",
  "M155 -10 L183 111 170 212 113 426",
  "M-10 387 L165 342 290 352 M365 20 L470 61 810 78",
];
const labelPos = [
  [554, 240],
  [302, 132],
  [123, 339],
  [484, 382],
  [147, 104],
  [65, 41],
  [691, 310],
  [643, 30],
];
export default function MapView({
  s,
  t,
  now,
  select,
  pilot,
  order,
}: {
  s: State;
  t: T;
  now: number;
  select: (id: number) => void;
  pilot: (i: number) => void;
  order?: Order;
}) {
  const [full, F] = useState(false),
    [zoom, Z] = useState(1),
    [pan, P] = useState([0, 0]),
    [layers, L] = useState(false),
    [traffic, A] = useState(false),
    [zones, B] = useState(false),
    [routes, R] = useState(true);
  const drag = useRef<number[]>([]);
  const orders = order ? [order] : s.orders.filter((o) => o.stage < 7);
  let pilots = s.pilots
    .map((a, i) => i)
    .filter((i) => (order ? order.p === i : s.pilots[i].online));
  const pts = pilots.map((i) => position(s, i, now));
  return (
    <div className={"map " + (full ? "full" : "")} dir="ltr">
      <div
        className="canvas"
        style={{
          transform: `translate(${pan[0]}px,${pan[1]}px) scale(${zoom})`,
        }}
        onPointerDown={(e) => {
          if ((e.target as Element).closest("button")) return;
          drag.current = [e.clientX - pan[0], e.clientY - pan[1]];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current.length) return;
          const limit = (zoom - 1) * 0.5;
          P(
            [e.clientX - drag.current[0], e.clientY - drag.current[1]].map(
              (v, i) =>
                Math.max(
                  -limit *
                    (i
                      ? e.currentTarget.clientHeight
                      : e.currentTarget.clientWidth),
                  Math.min(
                    limit *
                      (i
                        ? e.currentTarget.clientHeight
                        : e.currentTarget.clientWidth),
                    v,
                  ),
                ),
            ),
          );
        }}
        onLostPointerCapture={() => (drag.current = [])}
      >
        <svg
          viewBox="0 0 800 400"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
        >
          <defs>
            {[16, -24, 48, 5].map((angle, i) => (
              <pattern
                key={angle}
                id={"blocks" + i}
                width="92"
                height="82"
                patternUnits="userSpaceOnUse"
                patternTransform={`rotate(${angle})`}
              >
                <rect width="92" height="82" fill="#edece6" />
                <path
                  d="M0 0H92V82H0Z M0 38H92 M47 0V82"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="3.2"
                />
                <path
                  d="M0 13H47 M0 26H47 M18 38V82 M32 38V82 M61 0V38 M77 0V38 M47 51H92 M47 68H92"
                  stroke="#fff"
                  strokeWidth="1.8"
                />
                <path
                  d="M3 4H31V9H3Z M67 8H73V33H67Z M23 52H28V77H23Z M50 55H82V63H50Z"
                  fill="#e5e4de"
                />
              </pattern>
            ))}
          </defs>
          <rect width="800" height="400" fill="url(#blocks0)" />
          <path
            fill="url(#blocks1)"
            d="M0 120L200 170 270 400H0Z M480 0H800V167L620 186Z"
          />
          <path
            fill="url(#blocks2)"
            d="M495 0L400 191 581 180 639 0Z M524 227L800 206V400H652Z"
          />
          <path fill="url(#blocks3)" d="M430 247L530 210 656 400H427Z" />
          {Array.from({ length: 57 }, (_, i) => (
            <rect
              key={i}
              x={(i * 179) % 801}
              y={(i * i * 19 + 11) % 397}
              width={10 + (i % 6) * 4}
              height={8 + (i % 4) * 4}
              rx="3"
              fill="#badeae"
              opacity=".78"
              transform={`rotate(${i % 2 ? 15 : -20} ${(i * 179) % 801} ${(i * i * 19 + 11) % 397})`}
            />
          ))}
          <path
            fill="#a8d9f5"
            d="M309 -20C282 68 220 79 235 167S291 263 295 300Q325 363 254 420H367C449 304 352 280 392 197S395 57 379 -20Z"
          />
          <path
            d="M349 9 Q238 103 254 167T335 302Q365 314 355 253C346 190 420 121 349 9"
            fill="url(#blocks1)"
            stroke="white"
            strokeWidth="4"
          />
          <path
            fill="#b4dfa6"
            d="M264 163Q303 116 363 161L343 249 314 264Q286 228 264 163 M66 171L102 158 119 196 78 212Z M587 219L640 257 615 289 568 247Z"
          />
          <ellipse
            cx="313"
            cy="202"
            rx="31"
            ry="44"
            fill="none"
            stroke="white"
            strokeWidth="3"
          />
          {["#dddcd3", "#fff", "#f7d98a"].map((c, j) =>
            highways.map((d, i) =>
              j === 2 && i > 3 ? null : (
                <path
                  key={c + i}
                  d={d}
                  fill="none"
                  stroke={c}
                  strokeWidth={[8, 6, 2.5][j]}
                />
              ),
            ),
          )}
          {traffic &&
            highways
              .slice(0, 6)
              .map((d, i) => (
                <path
                  key={d}
                  d={d}
                  fill="none"
                  stroke={
                    ["#10b981", "#f9a720", "#f34848"][
                      (i + Math.floor(now / 10000) + s.traffic) % 3
                    ]
                  }
                  strokeWidth="4"
                  strokeDasharray="60 18"
                />
              ))}
          {zones &&
            s.zones.map((z, i) => (
              <circle
                key={i}
                cx={center(i)[0]}
                cy={center(i)[1]}
                r="38"
                strokeDasharray="5 4"
                stroke={z.on ? "#3473ef" : "red"}
                fill={z.on ? "#388aff0d" : "#ff000044"}
              />
            ))}
          {routes &&
            orders.slice(0, order ? 1 : 9).map((o, i) => {
              if (o.p < 0) return null;
              const [x, y] = position(s, o.p, now),
                [a, b] = center(o.z);
              let d = `M${x} ${y} L${x + (a - x) * 0.4} ${y + (b - y) * 0.12} L${x + (a - x) * 0.65} ${y + (b - y) * 0.84} L${a} ${b}`;
              return (
                <g key={o.id}>
                  <path d={d} fill="none" stroke="white" strokeWidth="6" />
                  <path
                    d={d}
                    fill="none"
                    stroke={i % 2 ? "#ff722b" : "#497ff5"}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={o.stage < 4 ? "7 5" : ""}
                  />
                </g>
              );
            })}
        </svg>
        {labelPos.map(([x, y], i) => (
          <span
            className="label"
            style={{ left: x / 8 + "%", top: y / 4 + "%" }}
            key={i}
          >
            {t(districts[i], districtsAr[i])}
          </span>
        ))}
        {orders
          .filter((o, i) => orders.findIndex((a) => a.z === o.z) === i)
          .map((o) => (
            <button
              key={o.id}
              title={"#" + o.id}
              className="pin"
              style={{
                left: center(o.z)[0] / 8 + "%",
                top: center(o.z)[1] / 4 + "%",
              }}
              onClick={() => select(o.id)}
            >
              <MapPin size={29} fill="#ff611f" color="white" />
              <i />
            </button>
          ))}
        {pilots.map((p, i) => (
          <button
            className="vehicle"
            key={p}
            title={s.pilots[p].name}
            style={{ left: pts[i][0] / 8 + "%", top: pts[i][1] / 4 + "%" }}
            onClick={() => pilot(p)}
          >
            <Motorbike size={18} />
          </button>
        ))}
        <span className="store" title={t("Sakaker store", "متجر سكاكر")}>
          <Store size={20} />
        </span>
      </div>
      <div className="maptools">
        <button title={t("Layers", "الطبقات")} onClick={() => L(!layers)}>
          <Layers size={17} />
        </button>
        <button title={t("Expand", "تكبير")} onClick={() => F(!full)}>
          {full ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
        </button>
      </div>
      {layers && (
        <div className="layers">
          {[
            [traffic, A, t("Traffic", "المرور")],
            [zones, B, t("Zones", "المناطق")],
            [routes, R, t("Routes", "المسارات")],
          ].map(([v, f, name]) => (
            <label key={String(name)}>
              <input
                type="checkbox"
                checked={!!v}
                onChange={() => (f as (v: boolean) => void)(!v)}
              />
              {String(name)}
            </label>
          ))}
        </div>
      )}
      <div className="zoom">
        {[Plus, Minus, LocateFixed].map((Icon, i) => (
          <button
            key={i}
            aria-label={["+", "−", "GPS"][i]}
            onClick={() => {
              Z(
                i === 2 ? 1 : Math.min(3, Math.max(1, zoom + (i ? -0.4 : 0.4))),
              );
              if (i) P([0, 0]);
            }}
          >
            <Icon size={17} />
          </button>
        ))}
      </div>
      <span className="gps">
        <Navigation size={12} fill="currentColor" /> GPS ·{" "}
        {t("Simulated", "محاكاة")}
      </span>
    </div>
  );
}
