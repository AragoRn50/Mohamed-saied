export type T = (en: string, ar: string) => string;
export const stages = [
  "New",
  "Accepted",
  "Preparing",
  "Ready",
  "Assigned",
  "Picked up",
  "On the way",
  "Delivered",
  "Cancelled",
  "Failed",
];
export const stageAr = [
  "جديد",
  "مقبول",
  "قيد التحضير",
  "جاهز",
  "تم التعيين",
  "تم الاستلام",
  "في الطريق",
  "تم التوصيل",
  "ملغي",
  "فشل",
];
export const statuses = [
    "Pending approval",
    "Approved",
    "Rejected",
    "Suspended",
  ],
  statusAr = ["بانتظار الموافقة", "معتمد", "مرفوض", "موقوف"];
export const districts =
  "Downtown|Zamalek|Dokki|Garden City|Agouza|Mohandessin|Abdeen|Ramses|Maadi|Nasr City|Heliopolis|New Cairo|Giza|Shubra|Manial|Bab El Louk|Gezira".split(
    "|",
  );
export const districtsAr =
  "وسط البلد|الزمالك|الدقي|جاردن سيتي|العجوزة|المهندسين|عابدين|رمسيس|المعادي|مدينة نصر|مصر الجديدة|القاهرة الجديدة|الجيزة|شبرا|المنيل|باب اللوق|الجزيرة".split(
    "|",
  );
export const code = (i: number) => "Z" + String(i + 1).padStart(3, "0");
export type Point = [number, number];
const centers: Point[] = [
  [554, 207],
  [306, 92],
  [126, 302],
  [481, 343],
  [161, 133],
  [62, 81],
  [697, 273],
  [673, 67],
  [692, 372],
  [764, 168],
  [705, 114],
  [757, 315],
  [51, 360],
  [446, 40],
  [338, 380],
  [593, 310],
  [285, 233],
];
export function center(i: number): Point {
  let [x, y] = centers[i % 17];
  return [
    x + (i < 17 ? 0 : 28 * Math.cos(i)),
    y + (i < 17 ? 0 : 22 * Math.sin(i)),
  ];
}
export type Pilot = {
  name: string;
  email: string;
  status: number;
  online: boolean;
  z: number;
  pos: Point;
};
export type Order = {
  id: number;
  source: number;
  z: number;
  km: number;
  customer: string;
  items: number;
  cash: boolean;
  stage: number;
  p: number;
  peak: boolean;
  rates: number[];
  slot: number;
  group: number;
  why: string[];
  log: [number, string, string][];
  due: number;
  late: boolean;
  paid: boolean;
};
export type Entry = {
  p: number;
  id: number;
  amount: number;
  cash: number;
  type: number;
  time: number;
  confirmed?: number;
};
export type Notice = {
  kind: number;
  en: string;
  ar: string;
  time: number;
  id?: number;
  p?: number;
  incident?: number;
  loc?: string;
};
export type State = {
  pilots: Pilot[];
  orders: Order[];
  zones: { en: string; ar: string; on: boolean }[];
  events: Notice[];
  tx: Entry[];
  rates: number[];
  peak: boolean;
  traffic: number;
  admins: string[];
  templates: string[];
  templatesAr: string[];
  auto: number;
};
export const fee = (o: Order) =>
  Math.round(
    (((Math.max(o.rates[2], o.rates[0] + o.rates[1] * o.km) +
      (o.peak ? o.rates[3] : 0)) *
      o.rates[o.slot + 4]) /
      100) *
      100,
  ) / 100;
export const total = (o: Order) => o.items + fee(o);
export const load = (s: State, p: number) =>
  s.orders.filter((o) => o.p === p && o.stage < 7);
export const dist = (a: Point, b: Point) =>
  Math.hypot(a[0] - b[0], a[1] - b[1]) / 48;
export function position(s: State, p: number, now: number): Point {
  const pilot = s.pilots[p],
    o = load(s, p).find((a) => a.stage >= 5);
  let [x, y] = pilot.pos;
  if (!pilot.online) return [x, y];
  if (o) {
    let [tx, ty] = center(o.z),
      f = Math.min(0.98, Math.max(0, 1 - (o.due - now) / 600000));
    x += (tx - x) * f;
    y += (ty - y) * f;
  }
  return [
    x + 10 * Math.sin(now / 16000 + p),
    y + 6 * Math.cos(now / 11000 + p),
  ];
}
export const trafficDelay = (s: State, now: number) =>
  s.traffic || [0, 2, 4][Math.floor(now / 60000) % 3];
export const minutes = (s: State, o: Order, now: number) =>
  Math.max(1, Math.ceil((o.due - now) / 60000) + trafficDelay(s, now));
export function notify(
  s: State,
  kind: number,
  en: string,
  ar: string,
  id?: number,
  p?: number,
) {
  s.events.unshift({ kind, en, ar, time: Date.now(), id, p });
}
export function audit(o: Order, en: string, ar: string) {
  o.log.unshift([Date.now(), en, ar]);
}
export function assign(s: State, o: Order, manual?: number) {
  let candidates = s.pilots
    .map((a, i) => {
      let d = dist(position(s, i, Date.now()), [409, 202]),
        n = load(s, i).filter((x) => x !== o).length,
        local = a.z === o.z,
        eta = Math.ceil((d + o.km) * 2 + trafficDelay(s, Date.now()) + n * 4);
      return { i, d, n, local, eta, score: d + n * 6 + eta - (local ? 14 : 0) };
    })
    .filter(
      (c) => s.pilots[c.i].online && s.pilots[c.i].status === 1 && c.n < 3,
    )
    .sort((a, b) => a.score - b.score);
  let c =
    manual === undefined
      ? candidates[0]
      : candidates.find((x) => x.i === manual);
  if (!c) return false;
  const name = s.pilots[c.i].name;
  o.p = c.i;
  o.why = [
    `${manual === undefined ? "Auto" : "Manager"} • ${c.local ? "Same zone" : "Nearby zone"} • ${c.d.toFixed(1)} km to store • ${c.n} active • ${c.eta} min ETA`,
    `${manual === undefined ? "تلقائي" : "المدير"} • ${c.local ? "نفس المنطقة" : "منطقة مجاورة"} • ${c.d.toFixed(1)} كم للمتجر • ${c.n} نشط • ${c.eta} د`,
  ];
  audit(o, `Assigned to ${name}`, `تم التعيين إلى ${name}`);
  notify(
    s,
    1,
    `#${o.id} assigned to ${name}`,
    `#${o.id} تم تعيينه إلى ${name}`,
    o.id,
    o.p,
  );
  return true;
}
export function advance(s: State, o: Order, next: number) {
  o.stage = next;
  audit(o, stages[next], stageAr[next]);
  if (next === 7) {
    o.paid = true;
    s.tx.unshift({
      p: o.p,
      id: o.id,
      amount: fee(o),
      cash: o.cash ? total(o) : 0,
      type: 0,
      time: Date.now(),
    });
  }
  notify(
    s,
    next === 7 ? 2 : 7,
    `#${o.id} · ${stages[next]}`,
    `#${o.id} · ${stageAr[next]}`,
    o.id,
    o.p,
  );
}
export function incoming(s: State, source: number, z: number, cash: boolean) {
  let id = (s.orders[0]?.id ?? 4830) + 1;
  let o: Order = {
    id,
    source,
    z,
    cash,
    customer: [
      "Mona Adel",
      "Salma Ali",
      "Youssef Omar",
      "Sara Hany",
      "Malak Magdy",
      "Amr Tarek",
      "Heba Said",
    ][id % 7],
    items: 125 + (id % 14) * 25,
    km: Math.round((dist([409, 202], center(z)) + 1.4) * 10) / 10,
    p: -1,
    paid: !cash,
    stage: 0,
    slot: 0,
    group: 0,
    peak: s.peak,
    rates: [...s.rates],
    why: [],
    late: false,
    due: Date.now() + Math.ceil(14 + dist([409, 202], center(z)) * 2) * 60000,
    log: [],
  };
  s.orders.unshift(o);
  audit(o, "New order", "طلب جديد");
  assign(s, o);
  notify(
    s,
    0,
    `New ${source ? "InstaShop" : "Sakaker"} order #${id}`,
    `طلب ${source ? "إنستاشوب" : "سكاكر"} جديد #${id}`,
    id,
    o.p,
  );
  return o;
}
export function seed(): State {
  let coords: Point[] = [
    [469, 113],
    [367, 86],
    [215, 240],
    [574, 294],
    [91, 196],
    [63, 253],
    [602, 164],
    [711, 142],
    [375, 329],
    [524, 44],
    [619, 357],
    [222, 347],
  ];
  let s: State = {
    peak: false,
    traffic: 0,
    auto: 0,
    rates: [25, 6, 50, 10, 100, 60, 60],
    admins: [
      "manager.one.placeholder@gmail.com",
      "manager.two.placeholder@gmail.com",
    ],
    templatesAr: [
      "طلب #{id} · {zone}\nالوصول: {eta} د",
      "سكاكر #{id}\n{status} · {eta} د\nالإجمالي: {total} ج.م",
      "تحديث الطلب #{id}\n{status} · {zone}",
    ],
    templates: [
      "Order #{id} · {zone}\nETA: {eta} min",
      "Sakaker #{id}\n{status} · {eta} min\nTotal: EGP {total}",
      "Dispatch update #{id}\n{status} · {zone}",
    ],
    pilots: [
      "Ahmed Hassan",
      "Omar Khaled",
      "Karim Ali",
      "Mostafa Adel",
      "Mahmoud Samir",
      "Youssef Taha",
      "Ali Nabil",
      "Hassan Saad",
      "Amr Ashraf",
      "Tarek Amin",
      "Ziad Hany",
      "Fady Emad",
      "Hany Salah",
      "Adel Omar",
      "Samy Gamal",
    ].map((name, i) => ({
      name,
      email: `pilot.demo.${i + 1}@gmail.com`,
      status: i < 12 ? 1 : i - 12 === 0 ? 0 : i - 11,
      online: i < 12,
      z: i,
      pos: coords[i] ?? [390, 200],
    })),
    zones: Array.from({ length: 102 }, (_, i) => ({
      en: districts[i % 17] + " " + (1 + Math.floor(i / 17)),
      ar: districtsAr[i % 17] + " " + (1 + Math.floor(i / 17)),
      on: true,
    })),
    orders: [],
    events: [],
    tx: [],
  };
  let now = Date.now();
  for (let i = 0; i < 38; i++) {
    let j = 37 - i,
      p = j % 12,
      o = incoming(s, j % 3 === 1 ? 0 : 1, p, i % 3 !== 0);
    o.p = p;
    o.stage = j >= 14 ? 7 : [0, 6, 3, 2, 5, 4, 6, 2, 6, 1, 4, 2, 3, 6][j];
    o.paid = !o.cash || o.stage === 7;
    o.due = now + (j === 6 ? -3 : 22 - (j % 11)) * 60000;
    o.late = j === 6;
    o.log = Array.from({ length: o.stage + 1 }, (_, k) => [
      now - (j * 5 + k * 2) * 60000,
      stages[o.stage - k],
      stageAr[o.stage - k],
    ]);
    o.why = [
      `Auto • Same zone • ${(1 + p * 0.3).toFixed(1)} km to store • 0 active • 16 min ETA`,
      `تلقائي • نفس المنطقة • ${(1 + p * 0.3).toFixed(1)} كم للمتجر • 0 نشط • 16 د`,
    ];
    if (o.stage === 7)
      s.tx.unshift({
        p,
        id: o.id,
        time: o.log[0][0],
        amount: fee(o),
        cash: o.cash ? total(o) : 0,
        type: 0,
      });
  }
  s.tx.unshift(
    { p: 0, time: now - 400000, id: 0, amount: 30, cash: 0, type: 1 },
    { p: 0, time: now - 800000, id: 0, amount: -5, cash: 0, type: 2 },
  );
  s.events = [
    {
      kind: 0,
      en: "New InstaShop order #4868",
      ar: "طلب إنستاشوب جديد #4868",
      time: now - 12000,
      id: 4868,
      p: 0,
    },
    {
      kind: 1,
      en: "#4867 assigned to Omar Khaled",
      ar: "تم تعيين #4867 إلى Omar Khaled",
      time: now - 63000,
      id: 4867,
      p: 1,
    },
    {
      kind: 2,
      en: "Order #4854 delivered",
      ar: "تم توصيل #4854",
      time: now - 180000,
      id: 4854,
      p: 2,
    },
    {
      kind: 3,
      en: "Delay reported on #4862",
      ar: "تأخير في #4862",
      time: now - 300000,
      id: 4862,
      p: 6,
    },
    {
      kind: 7,
      en: "Order #4866 ready for pickup",
      ar: "الطلب #4866 جاهز للاستلام",
      time: now - 390000,
      id: 4866,
      p: 2,
    },
    {
      kind: 5,
      en: "Hany Salah · Pending approval",
      ar: "Hany Salah · بانتظار الموافقة",
      time: now - 550000,
      p: 12,
    },
  ];
  return s;
}
