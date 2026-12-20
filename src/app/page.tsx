"use client";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  Boxes,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CircleDollarSign,
  Clock3,
  Copy,
  Flame,
  Globe2,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  MapPinned,
  MessageCircle,
  Moon,
  Motorbike,
  Package,
  PanelLeft,
  Plus,
  Radio,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Siren,
  Store,
  Sun,
  Timer,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  Wallet,
  Wifi,
  X,
  ChartNoAxesCombined,
  ClipboardList,
} from "lucide-react";
import {
  State,
  T,
  Order,
  Notice,
  seed,
  notify,
  audit,
  assign,
  advance,
  incoming,
  fee,
  total,
  load,
  position,
  minutes,
  code,
  stages,
  stageAr,
  statuses,
  statusAr,
  center,
  dist,
  trafficDelay,
} from "./model";
import MapView from "./map";
const gmail = /^[a-z0-9][a-z0-9.]{2,50}@gmail\.com$/i;
const valid = (v: string) =>
  gmail.test(v) && !v.includes("..") && !v.includes(".@");
function sound() {
  try {
    const ctx = new AudioContext();
    let o = ctx.createOscillator(),
      g = ctx.createGain();
    g.gain.setValueAtTime(0.09, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    o.frequency.value = 820;
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.5);
    o.onended = () => ctx.close();
  } catch {}
}
function Logo() {
  return (
    <svg width="37" height="36" viewBox="0 0 40 36" fill="currentColor">
      <path d="M39 3H17Q9 3 7 11L6 14Q5 21 13 21H23L21 25H4L0 33H21Q29 33 32 25L33 22Q35 15 26 15H16L18 11H35Z" />
      <path d="M1 5h8L6 9H0zm-1 7h5l-1 4H0z" />
    </svg>
  );
}
const icons = [
  ShoppingBag,
  Motorbike,
  CheckCircle2,
  Clock3,
  Siren,
  UserCheck,
  Wallet,
  Package,
  MessageCircle,
];
const colors = [
  "orange",
  "blue",
  "green",
  "red",
  "red",
  "purple",
  "green",
  "purple",
  "green",
];
const navIcons = [
  LayoutDashboard,
  ClipboardList,
  Motorbike,
  MapPinned,
  Wallet,
  ChartNoAxesCombined,
  Bell,
  Settings2,
];
export default function App() {
  const [data, set] = useState<State>(),
    [now, N] = useState(0),
    [ar, Lang] = useState(false),
    [dark, D] = useState(false),
    [role, Role] = useState(0),
    [page, Page] = useState(0),
    [modal, M] = useState(""),
    [side, Side] = useState(false),
    [oid, O] = useState(0),
    [pid, I] = useState(0),
    [me, Me] = useState(0),
    [manager, Manager] = useState(0),
    [identity, Identity] = useState("manager.one.placeholder@gmail.com"),
    [zone, Zone] = useState(0),
    [query, Q] = useState(""),
    [filter, F] = useState("-1"),
    [toast, Toast] = useState(""),
    [mute, Mute] = useState(false),
    [read, Read] = useState(0),
    [recipient, Recipient] = useState(0),
    [msg, Msg] = useState(""),
    [track, Track] = useState(0),
    [pending, Pending] = useState(false);
  const context = useRef({ role, me, manager });
  const version = useRef(0),
    busy = useRef(false),
    latest = useRef<State | null>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    muted = useRef(false),
    arabic = useRef(false);
  const t: T = (en, a) => (ar ? a : en);
  useEffect(() => {
    function back(e: KeyboardEvent) {
      if (e.key === "Escape") {
        M("");
        Side(false);
      }
    }
    window.addEventListener("keydown", back);
    return () => window.removeEventListener("keydown", back);
  }, []);
  function flash(text: string) {
    Toast(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => Toast(""), 3200);
  }
  function apply(s: State, v: number) {
    version.current = v;
    latest.current = s;
    set(s);
    localStorage.setItem(
      "sakaker-data",
      JSON.stringify({ data: s, version: v }),
    );
  }
  async function save(next: State) {
    if (busy.current) return;
    busy.current = true;
    Pending(true);
    const old = latest.current;
    set(next);
    try {
      let res = await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: next, version: version.current }),
      });
      if (!res.ok) throw Error();
      const r = await res.json();
      apply(r.data, r.version);
      if (next.events[0]?.time !== old?.events[0]?.time && !muted.current)
        sound();
    } catch {
      if (old) set(old);
      flash(
        t(
          "Update conflict or offline. Please retry.",
          "تعذر الحفظ، حاول مجدداً",
        ),
      );
    } finally {
      busy.current = false;
      Pending(false);
    }
  }
  useEffect(() => {
    let active = true;
    N(Date.now());
    const url = new URLSearchParams(location.search);
    let id = Number(url.get("track"));
    if (id) {
      Role(3);
      Track(id);
    } else if (sessionStorage.sakaker) {
      const saved = JSON.parse(sessionStorage.sakaker);
      Role(saved.role);
      Me(saved.me);
      Manager(saved.manager);
      Identity(saved.identity ?? "manager.one.placeholder@gmail.com");
    }
    const cache = localStorage.getItem("sakaker-data");
    if (cache) {
      const c = JSON.parse(cache);
      apply(c.data, c.version);
    }
    Lang(localStorage.lang === "ar");
    D(localStorage.theme === "dark");
    Read(+localStorage.seen || 0);
    async function poll() {
      if (busy.current) return;
      try {
        let r = await (await fetch("/api/state", { cache: "no-store" })).json();
        if (!active || busy.current) return;
        if (!r.data) {
          await save(seed());
          return;
        }
        if (!latest.current || r.version > version.current) {
          let ev = r.data.events[0];
          let access = context.current;
          if (
            latest.current &&
            ev.time !== latest.current.events[0]?.time &&
            ((access.role === 0 && access.manager >= 0) ||
              (access.role === 1 && !!ev.id) ||
              (access.role === 2 && access.me >= 0 && ev.p === access.me))
          ) {
            if (!muted.current) sound();
            flash(arabic.current ? ev.ar : ev.en);
          }
          apply(r.data, r.version);
        }
      } catch {
        if (!latest.current) set(seed());
      }
    }
    poll();
    let h = setInterval(() => {
      N(Date.now());
      poll();
    }, 3000);
    return () => {
      active = false;
      clearInterval(h);
    };
  }, []);
  useEffect(() => {
    context.current = { role, me, manager };
    if (data && !location.search.includes("track="))
      sessionStorage.sakaker = JSON.stringify({ role, me, manager, identity });
  }, [data, role, me, manager, identity]);
  useEffect(() => {
    arabic.current = ar;
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
  }, [ar]);
  useEffect(() => {
    const d = latest.current;
    if (
      !d ||
      busy.current ||
      role === 3 ||
      (role === 2 && d.pilots[me]?.status !== 1) ||
      (role === 0 && d.admins[manager] !== identity)
    )
      return;
    const next = structuredClone(d);
    let changed = false;
    if (d.auto && d.auto < now) {
      const z = d.zones.findIndex((a, i) => a.on && i >= d.orders.length % 12);
      if (d.zones.some((a) => a.on))
        incoming(
          next,
          d.orders.length % 2,
          z < 0 ? d.zones.findIndex((a) => a.on) : z,
          true,
        );
      next.auto = now + 45000;
      changed = true;
    }
    for (const o of next.orders) {
      if (o.stage < 7 && o.p < 0 && assign(next, o)) changed = true;
      if (o.stage < 7 && !o.late && (o.due < now || d.traffic >= 8)) {
        o.late = true;
        notify(
          next,
          3,
          `ETA delay · #${o.id}`,
          `تأخير الوصول · #${o.id}`,
          o.id,
          o.p,
        );
        audit(
          o,
          "Delay escalated to manager and cashier",
          "تصعيد التأخير للمدير والكاشير",
        );
        changed = true;
      }
    }
    if (changed) {
      if (role !== 2 || next.events[0].p === me)
        flash(t(next.events[0].en, next.events[0].ar));
      save(next);
    }
  }, [now]);
  if (!data)
    return (
      <main className="loading">
        <Logo /> Sakaker
      </main>
    );
  const s = data,
    admin = role === 0,
    cashier = role === 1,
    rider = role === 2,
    customer = role === 3,
    self = s.pilots[me],
    allowed = !rider || self?.status === 1,
    events = rider
      ? s.events.filter((e) => e.p === me)
      : cashier
        ? s.events.filter((e) => !!e.id && e.kind !== 8)
        : s.events;
  const templates = ar ? (s.templatesAr ?? s.templates) : s.templates;
  const active = s.orders.filter((o) => o.stage < 7),
    done = s.orders.filter((o) => o.stage === 7),
    online = s.pilots.filter((p) => p.online),
    order = s.orders.find((o) => o.id === oid) ?? s.orders[0],
    who = s.pilots[pid],
    chosen = s.orders.find((o) => o.id === track) ?? s.orders[1];
  const roles = [
    t("Manager", "المدير"),
    t("Cashier", "الكاشير"),
    t("Pilot", "الطيار"),
    t("Customer", "العميل"),
  ];
  const nav = [
    t("Live dispatch", "التوزيع المباشر"),
    t("Orders", "الطلبات"),
    t("Pilots", "الطيارون"),
    t("Zones", "المناطق"),
    t("Wallets", "المحافظ"),
    t("Reports", "التقارير"),
    t("Notifications", "الإشعارات"),
    t("Settings", "الإعدادات"),
  ];
  const source = (o: Order) =>
    o.source ? t("InstaShop", "إنستاشوب") : t("Sakaker", "سكاكر");
  const name = (i: number) => s.pilots[i]?.name ?? t("Unassigned", "غير معين");
  const area = (i: number) => t(s.zones[i].en, s.zones[i].ar);
  const money = (n: number) => `${Number(n.toFixed(2))} ${t("EGP", "ج.م")}`;
  const eta = (o: Order) => minutes(s, o, now) + " " + t("min", "د");
  const time = (n: number) =>
    new Date(n).toLocaleTimeString(ar ? "ar-EG" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  const ago = (n: number) =>
    now - n < 60000
      ? t("Just now", "الآن")
      : now - n < 3600000
        ? Math.floor((now - n) / 60000) + t("m ago", " د مضت")
        : time(n);
  const stage = (o: Order) => t(stages[o.stage], stageAr[o.stage]);
  const status = (i: number) => t(statuses[i], statusAr[i]);
  const badge = (text: string, c = "green") => (
    <span className={"badge " + c}>
      <i />
      {text}
    </span>
  );
  const tag = (o: Order) =>
    badge(
      stage(o),
      [
        "blue",
        "purple",
        "orange",
        "green",
        "blue",
        "purple",
        "blue",
        "green",
        "red",
        "red",
      ][o.stage],
    );
  function go(i: number) {
    Page(i);
    M("");
    Q("");
    F("-1");
    if (innerWidth < 1000) Side(false);
    window.scrollTo(0, 0);
    if (i === 6) {
      Read(Date.now());
      localStorage.seen = Date.now();
    }
  }
  function switchRole(i: number) {
    Role(i);
    go(0);
    if (i === 2) {
      Me(-1);
      M("login");
    }
    if (i === 0) {
      Manager(-1);
      M("admin");
    }
    if (i !== 3) history.replaceState({}, "", "/");
  }
  function details(id: number) {
    O(id);
    M("order");
  }
  function profile(i: number) {
    I(i);
    M("pilot");
  }
  function update(
    fn: (d: State) => void,
    message = t("Changes saved", "تم الحفظ"),
    close = false,
  ) {
    if (busy.current || (rider && !allowed && modal !== "login" && me !== -1))
      return;
    let d = structuredClone(s);
    fn(d);
    save(d);
    if (message) flash(message);
    if (close) M("");
  }
  function edit(fn: (d: State, o: Order) => void, close = false) {
    update(
      (d) =>
        fn(
          d,
          d.orders.find((o) => o.id === oid)!,
        ),
      t("Order updated", "تم تحديث الطلب"),
      close,
    );
  }
  const iconBtn = (icon: React.ReactNode, title: string, click: () => void) => (
    <button className="icon" aria-label={title} title={title} onClick={click}>
      {icon}
    </button>
  );
  const toggle = (on: boolean, click: () => void, label: string) => (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={"switch " + (on ? "on" : "")}
      onClick={click}
    >
      <i />
    </button>
  );
  const live = badge(t("Live", "مباشر"));
  const empty = (
    <div className="empty">
      <CheckCircle2 />
      {t("Nothing here right now", "لا توجد بيانات حالياً")}
    </div>
  );
  const peak = (
    <div className="peak">
      <Flame size={17} />
      {t("Peak mode", "وضع الذروة")}
      {toggle(
        s.peak,
        () => update((d) => (d.peak = !d.peak)),
        t("Peak mode", "وضع الذروة"),
      )}
    </div>
  );
  const add = (
    <button
      className="primary"
      onClick={() => {
        Zone(s.zones.findIndex((a) => a.on));
        M("new");
      }}
    >
      <Plus />
      {t("New order", "طلب جديد")}
    </button>
  );
  const avatar = (i: number) => (
    <span className={"avatar " + ["blue", "green", "purple", "orange"][i % 4]}>
      {name(i)
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)}
    </span>
  );
  const brand = (
    <div className="brand">
      <Logo />
      Sakaker
    </div>
  );
  const roleButton = (
    <button className="rolebtn" onClick={() => M("role")}>
      <span className="tile orange">
        <ShieldCheck />
      </span>
      <span>
        <small>{t("Preview role", "دور المعاينة")}</small>
        <b>{roles[role]}</b>
      </span>
      <ChevronsUpDown size={16} />
    </button>
  );
  const heading = (title: string, action?: React.ReactNode, show = false) => (
    <div className="heading">
      <div className="row">
        <h1>{title}</h1>
        {show && live}
      </div>
      <div className="row">{action}</div>
    </div>
  );
  function eventList(list: Notice[], limit = 0) {
    return (
      <div className="events">
        {list.slice(0, limit || undefined).map((e, i) => {
          let Icon = icons[e.kind];
          return (
            <button
              key={i}
              onClick={() => {
                if (
                  rider &&
                  e.id &&
                  s.orders.find((x) => x.id === e.id)?.p !== me
                )
                  return flash(t("Order reassigned", "تم تغيير الطيار"));
                if (e.incident !== undefined) {
                  I(e.p!);
                  M("incident");
                } else if (e.id) details(e.id);
                else if (admin && e.p !== undefined) {
                  I(e.p);
                  M(e.kind === 6 ? "wallet" : "pilot");
                } else if (rider) go(e.kind === 6 ? 4 : 0);
                else go(6);
              }}
            >
              <span className={"tile " + colors[e.kind]}>
                <Icon />
              </span>
              <span>
                <b>{t(e.en, e.ar)}</b>
                <small>
                  {e.incident !== undefined
                    ? [
                        t("Open", "مفتوح"),
                        t("Responding", "جارٍ الاستجابة"),
                        t("Resolved", "تم الحل"),
                      ][e.incident] + " · "
                    : ""}
                  {ago(e.time)}
                </small>
              </span>
              {!limit && <ChevronRight size={16} />}
            </button>
          );
        })}
        {!list.length && empty}
      </div>
    );
  }
  function search(label: string) {
    return (
      <label className="search">
        <Search size={17} />
        <input
          placeholder={label}
          value={query}
          onChange={(e) => Q(e.target.value)}
        />
      </label>
    );
  }
  function matches(...a: string[]) {
    return a.join(" ").toLowerCase().includes(query.toLowerCase().trim());
  }
  function table(orders: Order[]) {
    return (
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                t("Order ID", "رقم الطلب"),
                t("Source", "المصدر"),
                t("Customer", "العميل"),
                roles[2],
                t("Zone", "المنطقة"),
                t("Status", "الحالة"),
                t("ETA", "الوصول"),
                t("Total", "الإجمالي"),
                "",
              ].map((a) => (
                <th key={a}>{a}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr
                key={o.id}
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && details(o.id)}
                onClick={() => details(o.id)}
              >
                <td>
                  <b>#{o.id}</b>
                  {!!o.group && <Boxes size={15} />}
                </td>
                <td>
                  <span className="row">
                    <span className={"source " + (o.source ? "insta" : "")}>
                      {o.source ? <ShoppingBag size={14} /> : <Logo />}
                    </span>
                    {source(o)}
                  </span>
                </td>
                <td>{o.customer}</td>
                <td>
                  <span className="row">
                    {o.p >= 0 && avatar(o.p)}
                    {name(o.p)}
                  </span>
                </td>
                <td>{area(o.z)}</td>
                <td>{tag(o)}</td>
                <td className={o.late ? "danger" : ""}>
                  {o.stage >= 7 ? "—" : eta(o)}
                </td>
                <td>{money(total(o))}</td>
                <td>
                  <ChevronRight size={15} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!orders.length && empty}
      </div>
    );
  }
  function stats() {
    return (
      <div className="stats">
        {[
          t("Active orders", "طلبات نشطة"),
          t("Pilots online", "طيارون متصلون"),
          t("Average ETA", "متوسط الوصول"),
          t("Delivered today", "تم التوصيل اليوم"),
        ].map((l, i) => {
          let Icon = [Package, Motorbike, Timer, CheckCircle2][i];
          let path = [
            "M0 32L10 26 21 29 32 19 41 21 52 9 65 16 76 14 88 4",
            "M0 32L9 28 18 30 30 17 41 22 52 14 63 18 76 8 88 6",
            "M0 14L10 21 21 17 32 25 42 16 53 20 65 12 76 18 88 9",
            "M0 31L12 22 22 27 32 22 43 24 53 13 64 16 77 7 88 5",
          ][i];
          return (
            <button
              className={
                "card stat " + ["orange", "green", "blue", "purple"][i]
              }
              key={l}
              onClick={() => {
                go([1, 2, 1, 1][i]);
                if (i === 3) F("7");
                if (i === 0) F("active");
              }}
            >
              <span className="row">
                <span className="tile">
                  <Icon />
                </span>
                {l}
              </span>
              <strong>
                {
                  [
                    active.length,
                    online.length,
                    Math.round(
                      active.reduce((n, o) => n + minutes(s, o, now), 0) /
                        (active.length || 1),
                    ),
                    done.length,
                  ][i]
                }
                {i === 2 && <small> {t("min", "د")}</small>}
              </strong>
              <svg viewBox="0 0 90 43" className="spark">
                <defs>
                  <linearGradient id={"g" + i} x2="0" y2="1">
                    <stop stopColor="currentColor" stopOpacity=".23" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d={path + " V43H0Z"} fill={`url(#g${i})`} />
                <path
                  d={path}
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="2.3"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          );
        })}
      </div>
    );
  }
  const viewAll = (i: number) => (
    <button className="link" onClick={() => go(i)}>
      {t("View all", "عرض الكل")}
      <ArrowRight size={15} />
    </button>
  );
  const trafficName = [
    t("Light", "خفيفة"),
    t("Moderate", "متوسطة"),
    t("Heavy", "كثيفة"),
  ][Math.floor(now / 60000) % 3];
  function dashboard() {
    return (
      <>
        {heading(
          nav[0],
          <>
            {peak}
            {add}
          </>,
          true,
        )}
        {stats()}
        <div className="split">
          <section className="card mapcard">
            <div className="bar">
              <h2>
                <MapIcon />
                {t("Dispatch map", "خريطة التوزيع")}
              </h2>
              <button className="traffic" onClick={() => M("traffic")}>
                <Activity size={16} />
                {t("Traffic", "المرور")}:{" "}
                {s.traffic === 8
                  ? t("Heavy", "كثيفة")
                  : s.traffic
                    ? t("Moderate", "متوسطة")
                    : trafficName}
                <ChevronDown size={14} />
              </button>
            </div>
            <MapView {...{ s, t, now }} select={details} pilot={profile} />
            <div className="legend">
              <span>
                <i />
                {nav[2]}
              </span>
              <span>
                <i />
                {nav[1]}
              </span>
              <span>
                <i />
                {t("Sakaker hub", "مركز سكاكر")}
              </span>
              <span>
                <Wifi size={14} />
                {t("GPS active", "الموقع نشط")}
              </span>
            </div>
          </section>
          <section className="card feed">
            <div className="bar">
              <h2>
                <Radio />
                {t("Live feed", "آخر الأحداث")}
              </h2>
              {iconBtn(
                mute ? <VolumeX /> : <Volume2 />,
                t("Sound", "الصوت"),
                () => {
                  Mute(!mute);
                  muted.current = !mute;
                  if (mute) sound();
                },
              )}
            </div>
            {eventList(events, 5)}
            <div className="foot">{viewAll(6)}</div>
          </section>
        </div>
        <section className="card">
          <div className="bar">
            <h2>
              {t("Active orders", "طلبات نشطة")}
              <em>{active.length}</em>
            </h2>
            {viewAll(1)}
          </div>
          {table(active)}
        </section>
      </>
    );
  }
  const payment = (o: Order) =>
    o.paid
      ? o.cash
        ? t("Cash collected", "تم التحصيل")
        : t("Card paid", "مدفوع بالبطاقة")
      : t("Cash due", "نقدي عند التسليم");
  const nextText = (o: Order) =>
    [
      t("Accept order", "قبول الطلب"),
      t("Start preparing", "بدء التحضير"),
      t("Mark ready", "جاهز"),
      t("Confirm assignment", "تأكيد التعيين"),
      t("Confirm handover", "تأكيد التسليم للطيار"),
      t("Start delivery", "بدء التوصيل"),
      o.cash
        ? t("Collect & deliver", "تحصيل وتوصيل")
        : t("Confirm delivery", "تأكيد التوصيل"),
    ][o.stage];
  function next(o: Order) {
    return (
      o.stage < 7 &&
      (!rider || o.stage >= 4) &&
      (!cashier || o.stage <= 4) && (
        <button
          className="primary"
          disabled={o.stage >= 3 && o.p < 0}
          onClick={() =>
            update(
              (d) =>
                advance(
                  d,
                  d.orders.find((x) => x.id === o.id)!,
                  o.stage + 1,
                ),
              t("Order updated", "تم تحديث الطلب"),
            )
          }
        >
          {nextText(o)}
          <ArrowRight />
        </button>
      )
    );
  }
  function ticket(o: Order) {
    return (
      <div className="ticket card" key={o.id}>
        <button className="between" onClick={() => details(o.id)}>
          <h2>#{o.id}</h2>
          {tag(o)}
        </button>
        <p>
          {source(o)} · {area(o.z)}
        </p>
        <b>{rider ? o.customer : name(o.p)}</b>
        <div className="between">
          <span>{payment(o)}</span>
          <b>{money(total(o))}</b>
        </div>
        <div className="between">
          <button className="link" onClick={() => details(o.id)}>
            {t("Details", "التفاصيل")}
            <ChevronRight size={14} />
          </button>
          <span className={o.late ? "danger" : ""}>
            {o.late ? t("Delayed · ", "متأخر · ") : ""}
            {eta(o)}
          </span>
        </div>
        {next(o)}
      </div>
    );
  }
  function kitchen() {
    return (
      <>
        {heading(t("Cashier board", "لوحة الكاشير"), add, true)}
        <div className="board">
          {[[0], [1, 2], [3, 4], [5, 6]].map((group, i) => {
            const list = active.filter((o) => group.includes(o.stage));
            return (
              <div key={i}>
                <h2>
                  {
                    [
                      t("Incoming", "وارد"),
                      t("Kitchen", "المطبخ"),
                      t("Handover", "تسليم للطيار"),
                      t("Dispatched", "خرج للتوصيل"),
                    ][i]
                  }
                  <em>{list.length}</em>
                </h2>
                {list.map(ticket)}
                {!list.length && empty}
              </div>
            );
          })}
        </div>
      </>
    );
  }
  function listPage() {
    const orders = s.orders.filter(
      (o) =>
        (filter === "-1" ||
          (filter === "active" ? o.stage < 7 : o.stage === +filter)) &&
        matches("#" + o.id, o.customer, area(o.z), source(o), name(o.p)),
    );
    return (
      <>
        {heading(nav[1], add)}
        <section className="card">
          <div className="bar">
            {search(t("Search orders", "بحث الطلبات"))}
            <select value={filter} onChange={(e) => F(e.target.value)}>
              <option value="-1">{t("All statuses", "كل الحالات")}</option>
              <option value="active">{t("Active", "نشط")}</option>
              {stages.map((a, i) => (
                <option key={a} value={i}>
                  {t(a, stageAr[i])}
                </option>
              ))}
            </select>
          </div>
          {table(orders)}
        </section>
      </>
    );
  }
  function directories() {
    return (
      <>
        {heading(
          nav[page],
          <b>
            {page === 3 ? "102" : s.pilots.length} {nav[page === 3 ? 3 : 2]}
          </b>,
        )}
        <section className="card">
          <div className="bar">
            {search(t("Search", "بحث"))}
            {page === 2 && (
              <select value={filter} onChange={(e) => F(e.target.value)}>
                <option value="-1">{t("All pilots", "كل الطيارين")}</option>
                {statuses.map((a, i) => (
                  <option key={i} value={i}>
                    {status(i)}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="directory">
            {page === 3
              ? s.zones.map(
                  (z, i) =>
                    matches(area(i), code(i)) && (
                      <button
                        key={i}
                        onClick={() => {
                          Zone(i);
                          M("zone");
                        }}
                      >
                        <span className="tile blue">
                          <MapPinned />
                        </span>
                        <span>
                          <b>
                            {code(i)} · {area(i)}
                          </b>
                          <small>
                            {nav[2]}: {s.pilots.filter((a) => a.z === i).length}{" "}
                            · {nav[1]}: {active.filter((o) => o.z === i).length}
                          </small>
                        </span>
                        {badge(
                          z.on ? t("Active", "نشط") : t("Paused", "متوقف"),
                          z.on ? "green" : "red",
                        )}
                      </button>
                    ),
                )
              : s.pilots.map(
                  (p, i) =>
                    matches(p.name, p.email, area(p.z)) &&
                    (filter === "-1" || p.status === +filter) && (
                      <button
                        key={i}
                        onClick={() => {
                          I(i);
                          M(page === 4 ? "wallet" : "pilot");
                        }}
                      >
                        {avatar(i)}
                        <span>
                          <b>{p.name}</b>
                          <small>
                            {area(p.z)} · {load(s, i).length}{" "}
                            {t("active", "نشط")}
                          </small>
                        </span>
                        {page === 4
                          ? badge(
                              s.tx.some(
                                (a) =>
                                  a.p === i && a.type === 3 && !a.confirmed,
                              )
                                ? t("Pending", "معلق")
                                : money(owed(i)),
                              "orange",
                            )
                          : badge(
                              p.status === 1
                                ? p.online
                                  ? t("Online", "متصل")
                                  : t("Offline", "غير متصل")
                                : p.status
                                  ? "red"
                                  : "orange",
                            )}
                      </button>
                    ),
                )}
          </div>
        </section>
      </>
    );
  }
  function reports() {
    const sales = done.reduce((a, o) => a + total(o), 0);
    return (
      <>
        {heading(
          nav[5],
          <button
            className="primary"
            onClick={() => {
              const a = document.createElement("a");
              a.download = "sakaker.csv";
              a.href = URL.createObjectURL(
                new Blob([
                  "ID,Source,Zone,Stage,Fee EGP,Total EGP,Pilot\n" +
                    s.orders
                      .map((o) =>
                        [
                          o.id,
                          source(o),
                          code(o.z),
                          stage(o),
                          fee(o),
                          total(o),
                          name(o.p).replace(/[^\p{L} ]/gu, ""),
                        ].join(","),
                      )
                      .join("\n"),
                ]),
              );
              a.click();
            }}
          >
            {t("Export CSV", "تصدير CSV")}
          </button>,
        )}
        {stats()}
        <section className="card pad">
          <h2>
            {t("Delivered sales", "مبيعات التوصيل")} · {money(sales)}
          </h2>
          {s.pilots.map((p, i) => {
            const list = done.filter((o) => o.p === i);
            return (
              <div className="report" key={i}>
                <b>{p.name}</b>
                <progress
                  value={list.length}
                  max={Math.max(
                    ...s.pilots.map(
                      (_, j) => done.filter((o) => o.p === j).length,
                    ),
                    1,
                  )}
                />
                <span>
                  {list.length} ·{" "}
                  {money(list.reduce((a, o) => a + total(o), 0))}
                </span>
              </div>
            );
          })}
        </section>
      </>
    );
  }
  const line = (a: React.ReactNode, b: React.ReactNode) => (
    <div className="between">
      <span>{a}</span>
      <b>{b}</b>
    </div>
  );
  function owed(p: number) {
    return s.tx
      .filter((x) => x.p === p && (x.type !== 3 || x.confirmed))
      .reduce((a, x) => a + x.cash, 0);
  }
  function wallet(p: number) {
    const tx = s.tx.filter((x) => x.p === p),
      sum = (type: number) =>
        tx.filter((x) => x.type === type).reduce((a, x) => a + x.amount, 0),
      request = tx.find((x) => x.type === 3 && !x.confirmed),
      types = [
        t("Earnings", "الأرباح"),
        t("Bonuses", "المكافآت"),
        t("Deductions", "الخصومات"),
        t("Settlement receipt", "إيصال التسوية"),
      ];
    return (
      <div className="stack">
        <h2>
          <Wallet />
          {name(p)}
        </h2>
        <div className="box">
          {types.slice(0, 3).map((a, i) => (
            <div key={i}>{line(a, money(sum(i)))}</div>
          ))}
          {line(
            t("Earnings balance", "رصيد الأرباح"),
            money(sum(0) + sum(1) + sum(2)),
          )}
          {line(
            t("Cash collected", "النقد المحصل"),
            money(tx.reduce((a, x) => a + Math.max(x.cash, 0), 0)),
          )}
          {line(t("Owed to Sakaker", "المستحق لسكاكر"), money(owed(p)))}
        </div>
        {request ? (
          admin ? (
            <button
              className="primary"
              onClick={() =>
                update((d) => {
                  d.tx.find(
                    (x) => x.p === p && x.type === 3 && !x.confirmed,
                  )!.confirmed = Date.now();
                  notify(
                    d,
                    6,
                    `${name(p)} · Settlement confirmed`,
                    `${name(p)} · تم تأكيد التسوية`,
                    undefined,
                    p,
                  );
                })
              }
            >
              {t("Confirm cash received", "تأكيد استلام النقد")} ·{" "}
              {money(-request.cash)}
            </button>
          ) : (
            badge(
              t("Awaiting manager confirmation", "بانتظار تأكيد المدير"),
              "orange",
            )
          )
        ) : (
          rider && (
            <button
              className="primary"
              disabled={owed(p) <= 0}
              onClick={() =>
                update((d) => {
                  d.tx.unshift({
                    p,
                    id: 0,
                    type: 3,
                    time: Date.now(),
                    cash: -owed(p),
                    amount: 0,
                  });
                  notify(
                    d,
                    6,
                    `${name(p)} · Settlement requested`,
                    `${name(p)} · طلب تسوية`,
                    undefined,
                    p,
                  );
                })
              }
            >
              {t("Settle shift cash", "تسوية نقد الوردية")}
            </button>
          )
        )}
        {admin && (
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const type = Number(f.get("type"));
              update((d) => {
                d.tx.unshift({
                  p,
                  id: 0,
                  type,
                  time: Date.now(),
                  cash: 0,
                  amount: Number(f.get("amount")) * (type === 1 ? 1 : -1),
                });
                notify(
                  d,
                  6,
                  `${name(p)} · Wallet updated`,
                  `${name(p)} · تحديث المحفظة`,
                  undefined,
                  p,
                );
              });
            }}
          >
            <select name="type">
              <option value="1">{types[1]}</option>
              <option value="2">{types[2]}</option>
            </select>
            <input
              required
              name="amount"
              type="number"
              min="1"
              max="10000"
              placeholder="EGP"
            />
            <button className="primary">
              <Plus />
            </button>
          </form>
        )}
        <h3>{t("Transactions", "المعاملات")}</h3>
        {tx.map((x, i) => (
          <div className="box" key={i}>
            {line(
              types[x.type] + (x.id ? " #" + x.id : ""),
              money(x.type === 3 ? -x.cash : x.amount),
            )}
            <small>
              {new Date(x.time).toLocaleDateString()} · {time(x.time)}{" "}
              {x.type === 3
                ? ` · #S${x.time} · ` +
                  (x.confirmed
                    ? t("Confirmed ", "مؤكد ") + time(x.confirmed)
                    : t("Pending", "معلق"))
                : x.cash
                  ? " · " + t("Cash ", "نقدي ") + money(x.cash)
                  : ""}
            </small>
          </div>
        ))}
        {!tx.length && empty}
      </div>
    );
  }
  const rateLabels = [
    t("Base", "الأساس"),
    t("Per km", "لكل كم"),
    t("Minimum", "الحد الأدنى"),
    t("Peak", "الذروة"),
    ...[1, 2, 3].map((i) => t("Stop ", "محطة ") + i + " %"),
  ];
  function bill(o: Order) {
    const [a, b, c, d, ...rates] = o.rates;
    return (
      <div className="box">
        <h3>{t("Price breakdown", "تفاصيل السعر")}</h3>
        {line(`${a} + ${b} × ${o.km} ${t("km", "كم")}`, money(a + b * o.km))}
        {line(rateLabels[2], money(c))}
        {line(rateLabels[3], money(o.peak ? d : 0))}
        {line(
          t("Bundle", "تجميع") + " " + rates.join(" / "),
          `${o.group ? "#" + o.group + " · " : ""}${rates[o.slot]}%`,
        )}
        {line(t("Delivery fee", "رسوم التوصيل"), money(fee(o)))}
        {line(t("Items", "المنتجات"), money(o.items))}
        {line(payment(o), money(total(o)))}
      </div>
    );
  }
  function timeline(o: Order) {
    return (
      <div className="box">
        <h3>{t("Order timeline", "سجل الطلب")}</h3>
        {o.log.map(([n, en, a], i) => (
          <div key={i}>{line(t(en, a), time(n))}</div>
        ))}
      </div>
    );
  }
  function share(o: Order) {
    const url = location.origin + "/?track=" + o.id;
    return (
      <button
        className="outline"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            flash(t("Tracking link copied", "تم نسخ رابط التتبع"));
          } catch {
            window.prompt(t("Copy tracking link", "نسخ رابط التتبع"), url);
          }
        }}
      >
        <Copy />
        {t("Share tracking", "مشاركة التتبع")}
      </button>
    );
  }
  const recipients = [roles[2], roles[3], roles[0]];
  function message(o: Order, i: number) {
    Recipient(i);
    O(o.id);
    Msg(
      templates[i]
        .replaceAll("{id}", String(o.id))
        .replaceAll("{zone}", area(o.z))
        .replaceAll("{eta}", String(minutes(s, o, now)))
        .replaceAll("{status}", stage(o))
        .replaceAll("{total}", String(Number(total(o).toFixed(2)))),
    );
    M("message");
  }
  const whatsapp = (o: Order) => (
    <button className="outline" onClick={() => message(o, rider ? 1 : 0)}>
      <MessageCircle />
      {t("WhatsApp", "واتساب")}
    </button>
  );
  function gpsInfo(o: Order) {
    if (o.p < 0 || o.stage >= 7) return null;
    const point = position(s, o.p, now);
    const km = dist(point, center(o.z));
    return (
      <div className="box">
        {line(
          s.pilots[o.p].online
            ? t("GPS · simulated", "الموقع · محاكاة")
            : t("GPS offline", "الموقع غير متصل"),
          km.toFixed(1) + t(" km to pin", " كم للموقع"),
        )}
        {line(
          t("Geofence", "النطاق الجغرافي"),
          km < 0.8
            ? t("Inside delivery zone", "داخل منطقة التسليم")
            : t("Outside delivery zone", "خارج منطقة التسليم"),
        )}
        {line(
          t("Traffic delay", "تأخير المرور"),
          "+" + trafficDelay(s, now) + t(" min", " د"),
        )}
      </div>
    );
  }
  function tracking(o: Order) {
    return (
      <div className="stack">
        {line("#" + o.id + " · " + source(o), tag(o))}
        <h2>
          {area(o.z)} · {o.stage < 7 ? eta(o) : stage(o)}
        </h2>
        <MapView
          {...{ s, t, now, order: o }}
          select={() => flash(area(o.z))}
          pilot={() => flash(name(o.p))}
        />
        {line(roles[2], name(o.p))}
        {gpsInfo(o)}
        <div className="wrap">
          {share(o)}
          {whatsapp(o)}
        </div>
        {bill(o)}
        {timeline(o)}
      </div>
    );
  }
  function detail(o: Order) {
    const group = active.filter((x) => x.group && x.group === o.group);
    return (
      <div className="stack">
        {line("#" + o.id + " · " + source(o), tag(o))}
        <h2>
          {o.customer} · {area(o.z)}
        </h2>
        {line(name(o.p), o.stage < 7 ? eta(o) : stage(o))}
        {o.late && badge(t("Delay escalated", "تم تصعيد التأخير"), "red")}
        {next(o)}
        {gpsInfo(o)}
        {rider && (
          <MapView
            {...{ s, t, now, order: o }}
            select={() => flash(area(o.z))}
            pilot={() => flash(name(me))}
          />
        )}
        {admin && o.stage < 7 && (
          <div className="box">
            <h3>{t("Dispatch decision", "قرار التوزيع")}</h3>
            <p>
              {o.why[ar ? 1 : 0] ||
                t("No available pilot", "لا يوجد طيار متاح")}
            </p>
            <select
              aria-label={roles[2]}
              value={o.p}
              onChange={(e) =>
                edit((d) => {
                  const p = +e.target.value;
                  for (const a of d.orders.filter(
                    (x) =>
                      x.stage < 7 &&
                      (x.id === o.id || (o.group && x.group === o.group)),
                  ))
                    assign(d, a, p);
                })
              }
            >
              <option value="-1" disabled>
                {name(-1)}
              </option>
              {s.pilots.map(
                (p, i) =>
                  p.online &&
                  p.status === 1 && (
                    <option
                      key={i}
                      value={i}
                      disabled={
                        i !== o.p &&
                        load(s, i).length + Math.max(1, group.length) > 3
                      }
                    >
                      {p.name} · {load(s, i).length}/3
                    </option>
                  ),
              )}
            </select>
            {o.stage < 5 && o.p >= 0 && group.length < 3 && (
              <select
                value=""
                onChange={(e) => {
                  const id = +e.target.value;
                  edit((d, x) => {
                    const other = d.orders.find((a) => a.id === id)!;
                    x.group = x.group || x.id;
                    other.group = x.group;
                    other.slot = Math.max(1, group.length);
                    assign(d, other, x.p);
                    for (const a of [x, other])
                      audit(a, "Bundled #" + x.group, "مجموعة #" + x.group);
                  });
                }}
              >
                <option value="" disabled>
                  {t("Bundle with another order", "تجميع مع طلب آخر")}
                </option>
                {active
                  .filter(
                    (a) =>
                      a.id !== o.id &&
                      !a.group &&
                      a.stage < 5 &&
                      (a.p === o.p || load(s, o.p).length < 3),
                  )
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      #{a.id} · {area(a.z)}
                    </option>
                  ))}
              </select>
            )}
            {!!o.group && (
              <button
                className="link"
                onClick={() =>
                  edit((d) =>
                    d.orders
                      .filter((a) => a.group === o.group && a.stage < 7)
                      .forEach((a) => {
                        a.slot = a.group = 0;
                        audit(a, "Unbundled", "تم فك التجميع");
                      }),
                  )
                }
              >
                {t("Ungroup", "فك المجموعة")}{" "}
                {group.map((a) => "#" + a.id).join(" ")}
              </button>
            )}
          </div>
        )}
        <div className="wrap">
          {share(o)}
          {whatsapp(o)}
          <button className="outline" onClick={() => M("track")}>
            <MapPinned />
            {t("Track", "تتبع")}
          </button>
        </div>
        {bill(o)}
        {timeline(o)}
        {o.stage < 7 && (
          <div className="wrap">
            <button
              className="outline"
              onClick={() =>
                edit((d, x) => {
                  x.due += 600000;
                  x.late = true;
                  audit(x, "Delay +10 min", "تأخير 10 د");
                  notify(
                    d,
                    3,
                    "Delay +10 min #" + x.id,
                    "تأخير 10 د #" + x.id,
                    x.id,
                    x.p,
                  );
                })
              }
            >
              {t("Report delay", "إبلاغ بتأخير")}
            </button>
            {(!rider || o.stage >= 5) && (
              <button
                className="outline danger"
                onClick={() =>
                  edit((d, x) => advance(d, x, x.stage >= 5 ? 9 : 8), true)
                }
              >
                {o.stage >= 5
                  ? t("Mark failed", "فشل التوصيل")
                  : t("Cancel order", "إلغاء الطلب")}
              </button>
            )}
          </div>
        )}
      </div>
    );
  }
  function messageForm(template: boolean) {
    return (
      <div className="stack">
        <h2>
          <MessageCircle />
          {t("WhatsApp · Simulation", "واتساب · محاكاة")}
        </h2>
        <select
          value={recipient}
          onChange={(e) => {
            const i = +e.target.value;
            if (!template) message(order, i);
            else {
              Recipient(i);
              Msg(templates[i]);
            }
          }}
        >
          {recipients.map((r, i) => (
            <option key={i} value={i}>
              {r}
            </option>
          ))}
        </select>
        <textarea
          rows={4}
          maxLength={320}
          value={msg}
          onChange={(e) =>
            Msg(e.target.value.split("\n").slice(0, 4).join("\n"))
          }
        />
        <small>
          {msg.split("\n").length}/4 · {t("Maximum 4 lines", "بحد أقصى ٤ أسطر")}
        </small>
        {template && <small>{"{id} {zone} {eta} {status} {total}"}</small>}
        <div className="box">
          <b>{t("Message preview", "معاينة الرسالة")}</b>
          <p style={{ whiteSpace: "pre-wrap" }}>{msg}</p>
        </div>
        <button
          disabled={!msg.trim()}
          className="primary"
          onClick={() =>
            update(
              (d) => {
                if (template) {
                  if (ar) {
                    d.templatesAr ??= [...d.templates];
                    d.templatesAr[recipient] = msg;
                  } else d.templates[recipient] = msg;
                } else
                  notify(
                    d,
                    8,
                    `WhatsApp demo → ${["Pilot", "Customer", "Manager"][recipient]} #${oid}: ${msg}`,
                    `واتساب تجريبي ← ${["الطيار", "العميل", "المدير"][recipient]} #${oid}: ${msg}`,
                    oid,
                    recipient === 0 ? order.p : undefined,
                  );
              },
              template
                ? t("Template saved", "تم حفظ القالب")
                : t(
                    "Simulated · no external message sent",
                    "محاكاة فقط دون إرسال خارجي",
                  ),
              true,
            )
          }
        >
          {template
            ? t("Save template", "حفظ القالب")
            : t("Simulate send", "محاكاة الإرسال")}
        </button>
      </div>
    );
  }
  const submit = (
    <button className="primary">
      <Check />
      {t("Save changes", "حفظ التعديلات")}
    </button>
  );
  function settings() {
    return (
      <>
        {heading(nav[7], peak)}
        <div className="settings">
          <form
            className="card pad stack"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              update(
                (d) => (d.rates = d.rates.map((_, i) => +form.get("v" + i)!)),
              );
            }}
          >
            <h2>
              <CircleDollarSign />
              {t("Delivery & bundle rules", "التوصيل وقواعد التجميع")}
            </h2>
            <small>
              {t(
                "EGP · Changes apply to new orders",
                "ج.م · التغييرات للطلبات الجديدة",
              )}
            </small>
            {s.rates.map((r, i) => (
              <label className="between" key={i}>
                {rateLabels[i]}
                <input
                  type="number"
                  name={"v" + i}
                  required
                  min="0"
                  max={i > 3 ? 100 : 999}
                  defaultValue={r}
                />
              </label>
            ))}
            {submit}
          </form>
          <div className="stack">
            <form
              className="card pad stack"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget),
                  a = [0, 1].map((i) =>
                    String(f.get("m" + i))
                      .trim()
                      .toLowerCase(),
                  );
                if (!a.every(valid) || a[0] === a[1])
                  return flash(
                    t(
                      "Two distinct Gmail accounts required",
                      "مطلوب حسابان مختلفان",
                    ),
                  );
                Identity(a[manager]);
                update((d) => (d.admins = a));
              }}
            >
              <h2>
                <ShieldCheck />
                {t("Manager allowlist", "حسابات المديرين")}
              </h2>
              <small>
                {t(
                  "Exactly two Gmail identities · simulation only. Use demo addresses.",
                  "حسابا جيميل فقط · محاكاة، استخدم بيانات تجريبية",
                )}
              </small>
              {s.admins.map((a, i) => (
                <input
                  dir="ltr"
                  type="email"
                  name={"m" + i}
                  defaultValue={a}
                  key={i}
                  required
                />
              ))}
              {submit}
            </form>
            <div className="card pad stack">
              <button
                className="outline"
                onClick={() => {
                  Recipient(0);
                  Msg(templates[0]);
                  M("template");
                }}
              >
                <MessageCircle />
                {t("WhatsApp templates", "قوالب واتساب")}
              </button>
              <button className="outline" onClick={() => M("traffic")}>
                <Activity />
                {t("Traffic simulation", "محاكاة المرور")}
              </button>
              {line(
                t("Auto intake · every 45s", "وارد تلقائي كل ٤٥ث"),
                toggle(
                  !!s.auto,
                  () =>
                    update((d) => (d.auto = d.auto ? 0 : Date.now() + 45000)),
                  "Auto",
                ),
              )}
              <button className="outline danger" onClick={() => M("reset")}>
                {t("Reset demo data", "إعادة ضبط البيانات")}
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }
  const zoneOptions = s.zones.map((z, i) => (
    <option key={i} value={i} disabled={!z.on}>
      {code(i)} · {area(i)}
    </option>
  ));
  function zoneEditor() {
    let z = s.zones[zone];
    return (
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          update(
            (d) =>
              (d.zones[zone] = {
                en: String(f.get("en")),
                ar: String(f.get("ar")),
                on: !!f.get("on"),
              }),
            t("Zone saved", "تم حفظ المنطقة"),
            true,
          );
        }}
      >
        <h2>{code(zone)}</h2>
        <input required name="en" defaultValue={z.en} />
        <input required name="ar" defaultValue={z.ar} />
        <label>
          <input name="on" type="checkbox" defaultChecked={z.on} />{" "}
          {t("Accept new orders", "قبول طلبات جديدة")}
        </label>
        {submit}
        <h3>{nav[2]}</h3>
        {s.pilots.map(
          (p, i) =>
            p.z === zone && (
              <button
                type="button"
                className="link"
                key={i}
                onClick={() => profile(i)}
              >
                {name(i)}
              </button>
            ),
        )}
        <h3>{nav[1]}</h3>
        {s.orders
          .filter((o) => o.z === zone)
          .map((o) => (
            <button
              type="button"
              key={o.id}
              className="between"
              onClick={() => details(o.id)}
            >
              #{o.id}
              {tag(o)}
            </button>
          ))}
      </form>
    );
  }
  function pilotEditor() {
    return (
      <div className="stack">
        <h2>
          {avatar(pid)}
          {who.name}
        </h2>
        <small>{who.email}</small>
        {line(t("Account", "الحساب"), status(who.status))}
        <div className="wrap">
          {[1, 2, 3].map((i) => (
            <button
              className={i === 1 ? "primary" : "outline danger"}
              disabled={i === who.status}
              key={i}
              onClick={() =>
                update((d) => {
                  let p = d.pilots[pid];
                  p.status = i;
                  p.online = i === 1;
                  if (!p.online)
                    load(d, pid).forEach((o) => {
                      o.p = -1;
                      o.why = [];
                      assign(d, o);
                    });
                  notify(
                    d,
                    5,
                    `${p.name} · ${statuses[i]}`,
                    `${p.name} · ${statusAr[i]}`,
                    undefined,
                    pid,
                  );
                })
              }
            >
              {
                [
                  "",
                  t("Approve", "اعتماد"),
                  t("Reject", "رفض"),
                  t("Suspend", "إيقاف"),
                ][i]
              }
            </button>
          ))}
        </div>
        {who.status === 1 &&
          line(
            t("Online", "متصل"),
            toggle(
              who.online,
              () => update((d) => (d.pilots[pid].online = !who.online)),
              "GPS",
            ),
          )}
        <label>
          {nav[3]}
          <select
            value={who.z}
            onChange={(e) => update((d) => (d.pilots[pid].z = +e.target.value))}
          >
            {zoneOptions}
          </select>
        </label>
        <button className="outline" onClick={() => M("wallet")}>
          <Wallet />
          {nav[4]}
        </button>
        <h3>{nav[1]}</h3>
        {load(s, pid).map((o) => (
          <button key={o.id} className="between" onClick={() => details(o.id)}>
            #{o.id}
            {tag(o)}
          </button>
        ))}
      </div>
    );
  }
  function login(isAdmin: boolean) {
    return (
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget),
            email = String(f.get("email")).trim().toLowerCase();
          if (!valid(email))
            return flash(t("Use a Gmail address", "استخدم عنوان جيميل"));
          if (isAdmin) {
            const i = s.admins.indexOf(email);
            if (i < 0)
              return flash(
                t("Access denied · not allowlisted", "الدخول مرفوض"),
              );
            Manager(i);
            Identity(email);
          } else {
            let i = s.pilots.findIndex((p) => p.email === email);
            if (i < 0) {
              const n = String(f.get("name")).trim();
              if (!n)
                return flash(
                  t(
                    "Enter a name for your new account",
                    "أدخل اسم الحساب الجديد",
                  ),
                );
              i = s.pilots.length;
              update((d) => {
                d.pilots.push({
                  name: n,
                  email,
                  status: 0,
                  online: false,
                  z: 0,
                  pos: [410, 210],
                });
                notify(
                  d,
                  5,
                  n + " · Pending approval",
                  n + " · بانتظار الموافقة",
                  undefined,
                  i,
                );
              });
            }
            Me(i);
          }
          M("");
          go(0);
        }}
      >
        <h2>
          {roles[isAdmin ? 0 : 2]} · {t("Gmail simulation", "محاكاة جيميل")}
        </h2>
        <small>
          {t(
            "Preview only. Use demo details, no password.",
            "للمعاينة فقط. استخدم بيانات تجريبية بدون كلمة مرور.",
          )}
        </small>
        <input
          name="email"
          type="email"
          placeholder="example@gmail.com"
          required
        />
        {!isAdmin && (
          <input
            name="name"
            maxLength={32}
            placeholder={t("Full name for new account", "الاسم للحساب الجديد")}
          />
        )}
        <button className="primary">
          {isAdmin
            ? t("Sign in", "تسجيل الدخول")
            : t("Sign in / Create account", "دخول / إنشاء حساب")}
        </button>
        <h3>{t("Demo accounts", "حسابات تجريبية")}</h3>
        {(isAdmin ? s.admins : s.pilots.map((p) => p.name)).map(
          (a, i) =>
            (!isAdmin ||
              a === `manager.${i ? "two" : "one"}.placeholder@gmail.com`) && (
              <button
                type="button"
                key={i}
                className="between box"
                onClick={() => {
                  if (isAdmin) {
                    Manager(i);
                    Identity(a);
                  } else Me(i);
                  go(0);
                }}
              >
                {a}
                {isAdmin ? (
                  <ChevronRight />
                ) : (
                  badge(
                    status(s.pilots[i].status),
                    s.pilots[i].status === 1 ? "green" : "orange",
                  )
                )}
              </button>
            ),
        )}
      </form>
    );
  }
  function pilotApp() {
    if (!self) return <section className="card pad">{login(false)}</section>;
    if (!allowed)
      return (
        <div className="card pad stack">
          <h2>{self.name}</h2>
          {badge(status(self.status), "orange")}
          <p>
            {t(
              "Operations locked. A manager must approve this account in Pilots.",
              "العمليات مغلقة حتى يعتمد المدير الحساب من قائمة الطيارين.",
            )}
          </p>
          <button className="outline" onClick={() => Me(-1)}>
            {t("Sign out", "خروج")}
          </button>
        </div>
      );
    if (page === 4) return <div className="card pad">{wallet(me)}</div>;
    const mine = load(s, me);
    return (
      <>
        {heading(
          self.name,
          <button
            className="primary sos"
            onClick={() => {
              const pos = position(s, me, now);
              update(
                (d) => {
                  notify(
                    d,
                    4,
                    "SOS · " + name(me),
                    "استغاثة · " + name(me),
                    undefined,
                    me,
                  );
                  Object.assign(d.events[0], {
                    incident: 0,
                    loc: `${(30.05 - pos[1] / 10000).toFixed(5)}, ${(31.18 + pos[0] / 10000).toFixed(5)} · ${area(self.z)}`,
                  });
                },
                t("SOS sent to manager", "أرسلت الاستغاثة للمدير"),
              );
              I(me);
              M("incident");
            }}
          >
            <Siren />
            SOS
          </button>,
        )}
        <div className="card pad stack">
          {line(
            area(self.z) +
              " · " +
              (self.online ? t("Online", "متصل") : t("Offline", "غير متصل")),
            toggle(
              self.online,
              () => update((d) => (d.pilots[me].online = !self.online)),
              "GPS",
            ),
          )}
          <div className="wrap">
            <button className="outline" onClick={() => go(4)}>
              <Wallet />
              {t("My wallet", "محفظتي")}
            </button>
            <button className="outline" onClick={() => Me(-1)}>
              <LogOut />
              {t("Sign out", "خروج")}
            </button>
          </div>
        </div>
        {mine.map(ticket)}
        {!mine.length && empty}
        <h2>{t("Delivery history", "سجل التوصيل")}</h2>
        {s.orders
          .filter((o) => o.p === me && o.stage >= 7)
          .map((o) => (
            <button
              className="card pad between"
              key={o.id}
              onClick={() => details(o.id)}
            >
              #{o.id}
              {tag(o)}
            </button>
          ))}
      </>
    );
  }
  function incident() {
    let e = s.events.find((a) => a.kind === 4 && a.p === pid);
    if (!e) return empty;
    return (
      <div className="stack">
        <h2 className="danger">
          <Siren />
          {e.en}
        </h2>
        <b>GPS · {e.loc}</b>
        <small>{time(e.time)}</small>
        {line(
          t("Incident", "الحادث"),
          [
            t("Open", "مفتوح"),
            t("Responding", "جارٍ الاستجابة"),
            t("Resolved", "تم الحل"),
          ][e.incident!],
        )}
        {admin && e.incident !== 2 && (
          <button
            className="primary"
            onClick={() =>
              update((d) => {
                d.events.find((a) => a.kind === 4 && a.p === pid)!.incident =
                  e!.incident! + 1;
                notify(
                  d,
                  7,
                  name(pid) + (e!.incident ? " · Resolved" : " · Responding"),
                  name(pid) + (e!.incident ? " · تم الحل" : " · جارٍ الاستجابة"),
                  undefined,
                  pid,
                );
              })
            }
          >
            {e.incident ? t("Resolve", "حل") : t("Respond", "استجابة")}
          </button>
        )}
      </div>
    );
  }
  function newOrder() {
    return (
      <div className="stack">
        <h2>{t("Simulate incoming order", "محاكاة طلب وارد")}</h2>
        <select value={zone} onChange={(e) => Zone(+e.target.value)}>
          {zoneOptions}
        </select>
        <label>
          <input id="cash" type="checkbox" defaultChecked />{" "}
          {t("Cash on delivery", "الدفع عند التسليم")}
        </label>
        {[1, 0].map((i) => (
          <button
            disabled={!s.zones[zone]?.on}
            className="primary"
            key={i}
            onClick={() => {
              update(
                (d) => {
                  const x = incoming(
                    d,
                    i,
                    zone,
                    (document.getElementById("cash") as HTMLInputElement)
                      .checked,
                  );
                  O(x.id);
                },
                t("New order received", "طلب وارد جديد"),
              );
              M("order");
            }}
          >
            <Plus />
            {i ? t("InstaShop", "إنستاشوب") : t("Sakaker", "سكاكر")}
          </button>
        ))}
        {admin &&
          line(
            t("Auto intake · every 45s", "وارد تلقائي كل ٤٥ث"),
            toggle(
              !!s.auto,
              () => update((d) => (d.auto = d.auto ? 0 : Date.now() + 45000)),
              "Auto",
            ),
          )}
      </div>
    );
  }
  const locked = (admin && s.admins[manager] !== identity) || !allowed;
  const shared =
    customer &&
    typeof location !== "undefined" &&
    location.search.includes("track=");
  function dialog() {
    if ((modal === "pilot" || modal === "wallet") && !who) return empty;
    if (locked && !["login", "admin", "role"].includes(modal)) return empty;
    if (rider && modal === "order" && order.p !== me) return empty;
    switch (modal) {
      case "role":
        return (
          <div className="stack">
            <h2>{t("Switch preview role", "تبديل دور المعاينة")}</h2>
            {roles.map((r, i) => {
              let Icon = [ShieldCheck, Store, Motorbike, Users][i];
              return (
                <button
                  className="outline between"
                  key={r}
                  onClick={() => switchRole(i)}
                >
                  <Icon />
                  {r}
                  <ChevronRight />
                </button>
              );
            })}
            <small>
              {t(
                "Arena sandbox · Gmail, order intake, GPS, traffic and WhatsApp are simulated.",
                "معاينة أرينا · جيميل والطلبات والموقع والمرور وواتساب محاكاة.",
              )}
            </small>
          </div>
        );
      case "login":
      case "admin":
        return login(admin);
      case "new":
        return newOrder();
      case "incident":
        return incident();
      case "wallet":
        return wallet(pid);
      case "pilot":
        return pilotEditor();
      case "zone":
        return zoneEditor();
      case "message":
      case "template":
        return messageForm(modal === "template");
      case "order":
        return detail(order);
      case "track":
        return tracking(order);
      case "traffic":
        return (
          <div className="stack">
            <h2>{t("Simulated traffic", "محاكاة المرور")}</h2>
            {[0, 4, 8].map((n, i) => (
              <button
                key={i}
                className={n === s.traffic ? "primary" : "outline"}
                onClick={() =>
                  update(
                    (d) => (d.traffic = n),
                    t("Traffic updated", "تم تحديث المرور"),
                    true,
                  )
                }
              >
                {
                  [
                    t("Dynamic", "متغير"),
                    t("Moderate", "متوسط"),
                    t("Heavy", "كثيف"),
                  ][i]
                }{" "}
                · +{n || "0–4"} {t("min", "د")}
              </button>
            ))}
          </div>
        );
      case "reset":
        return (
          <button
            className="primary"
            onClick={() => {
              save(seed());
              go(0);
            }}
          >
            {t("Confirm reset for all roles", "تأكيد إعادة الضبط للجميع")}
          </button>
        );
    }
  }
  const menu = admin
    ? [0, 1, 2, 3, 4, 5, 6, 7]
    : cashier
      ? [0, 1, 6]
      : [0, 4, 6];
  const unread = events.some((e) => e.time > read);
  const incidentOpen = events.find(
    (e) => e.incident !== undefined && e.incident < 2,
  );
  const title = admin ? nav[page] : roles[role];
  function content() {
    if (admin && locked)
      return modal ? null : (
        <section className="card pad">{login(true)}</section>
      );
    if (customer)
      return (
        <section className="card pad stack">
          <h1>{t("Track delivery", "تتبع التوصيل")}</h1>
          {!shared && (
            <select value={chosen.id} onChange={(e) => Track(+e.target.value)}>
              {s.orders.map((o) => (
                <option key={o.id} value={o.id}>
                  #{o.id} · {stage(o)}
                </option>
              ))}
            </select>
          )}
          {shared && chosen.id !== track ? empty : tracking(chosen)}
        </section>
      );
    if (rider && !allowed) return modal ? null : pilotApp();
    if (page === 6)
      return (
        <>
          {heading(nav[6])}
          <section className="card">{eventList(events)}</section>
        </>
      );
    if (rider) return pilotApp();
    if (page === 1) return listPage();
    if (cashier) return kitchen();
    return page === 0
      ? dashboard()
      : page === 7
        ? settings()
        : page === 5
          ? reports()
          : directories();
  }
  return (
    <div
      className={
        "app " +
        (dark ? "dark " : "") +
        (side ? "toggled " : "") +
        (rider || customer ? "compact " : "") +
        (shared ? "shared" : "")
      }
    >
      {!shared && (
        <>
          <div className="shade" onClick={() => Side(false)} />
          <aside>
            {brand}
            <nav>
              {!locked &&
                !customer &&
                menu.map((i) => {
                  const Icon = navIcons[i];
                  return (
                    <div key={i}>
                      {(i === 0 ||
                        (i === 4 && admin) ||
                        (i === 6 && admin)) && (
                        <small>
                          {i === 0
                            ? t("Operations", "العمليات")
                            : i === 4
                              ? t("Business", "الأعمال")
                              : t("System", "النظام")}
                        </small>
                      )}
                      <button
                        className={page === i ? "selected" : ""}
                        onClick={() => go(i)}
                      >
                        <Icon />
                        {i === 0 && !admin ? roles[role] : nav[i]}
                        {i === 1 && <em>{active.length}</em>}
                        {i === 6 && unread && <i className="dot" />}
                      </button>
                    </div>
                  );
                })}
            </nav>
            <div className="sidefoot">
              <span className="row">
                <i className="dot" />
                {t("Simulation active", "المحاكاة نشطة")}
              </span>
              {roleButton}
            </div>
          </aside>
        </>
      )}
      <div className="workspace">
        <header>
          <div className="row">
            {!shared &&
              iconBtn(<PanelLeft />, t("Menu", "القائمة"), () => Side(!side))}
            <span className="crumb">
              {t("Operations", "العمليات")}
              <ChevronRight size={15} />
            </span>
            <b>{shared ? "Sakaker" : title}</b>
          </div>
          <div className="row controls">
            <button
              onClick={() => {
                Lang(!ar);
                localStorage.lang = ar ? "en" : "ar";
              }}
            >
              <Globe2 />
              {t("العربية", "EN")}
            </button>
            {iconBtn(dark ? <Sun /> : <Moon />, t("Theme", "المظهر"), () => {
              D(!dark);
              localStorage.theme = dark ? "light" : "dark";
            })}
            {!locked && !customer && (
              <button
                className="icon"
                aria-label={nav[6]}
                onClick={() => go(6)}
              >
                <Bell />
                {unread && <i className="dot" />}
              </button>
            )}
            {!shared && (
              <button className="user" onClick={() => M("role")}>
                <span className="avatar orange">
                  {admin ? "MO" : roles[role][0]}
                </span>
                <span>
                  <b>
                    {admin ? "Mo" : rider && self ? self.name : roles[role]}
                  </b>
                  <small>{roles[role]}</small>
                </span>
                <ChevronDown size={15} />
              </button>
            )}
          </div>
        </header>
        <main>
          {!shared && (
            <button className="mobileRole" onClick={() => M("role")}>
              <ChevronsUpDown size={16} />
              {roles[role]} · {t("Switch role", "تغيير الدور")}
            </button>
          )}
          {!locked && !customer && incidentOpen && (
            <button
              className="primary sos"
              onClick={() => {
                I(incidentOpen.p!);
                M("incident");
              }}
            >
              <Siren />
              {incidentOpen.en}
            </button>
          )}
          {cashier && active.some((o) => o.late) && (
            <button className="outline danger" onClick={() => go(6)}>
              <AlertTriangle />
              {t("Delayed orders", "طلبات متأخرة")}:{" "}
              {active.filter((o) => o.late).length}
            </button>
          )}
          {content()}
        </main>
      </div>
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) M("");
          }}
        >
          <section
            key={modal}
            className="dialog card"
            role="dialog"
            aria-modal="true"
          >
            <div className="bar">
              <b>
                {modal === "order" ? "#" + oid : roles[role]} ·{" "}
                {t("Preview", "معاينة")}
              </b>
              {iconBtn(<X />, t("Close", "إغلاق"), () => M(""))}
            </div>
            <div className="pad">{dialog()}</div>
          </section>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {pending && <div className="saving" />}
    </div>
  );
}
