type Role = "SUPER_ADMIN" | "GYM_MANAGER" | "MEMBER";

type User = {
  id: number;
  role: Role;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  gymId: number | null;
  isActive: boolean;
  image_url?: string;
  birthDate?: string | null;
  weight?: number | null;
  height?: number | null;
  address?: string | null;
  bio?: string | null;
};

type Gym = { id: number; name: string; address?: string; isActive: boolean };
type Plan = {
  id: number;
  gymId: number;
  name: string;
  description: string;
  tag?: string | null;
  type: "TIME_BASED" | "SESSION_BASED";
  durationDays: number;
  sessionCount: number;
  price: number;
  isActive: boolean;
  features: string[];
};
type Membership = {
  id: number;
  userId: number;
  gymId: number;
  planId: number;
  isActive: boolean;
  status: "ACTIVE" | "INACTIVE";
  startDate: string;
  endDate: string;
};
type Payment = {
  id: number;
  gym_id: number;
  user_id: number;
  membership_id: number;
  amount: number;
  method: string;
  received_by_id: number;
  createdAt: string;
  status: string;
};
type Attendance = {
  id: number;
  gymId: number;
  userId: number;
  membershipId: number;
  checkInAt: string;
  createdAt: string;
};
type Notification = {
  id: number;
  userId: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

type DB = {
  users: User[];
  gyms: Gym[];
  plans: Plan[];
  memberships: Membership[];
  payments: Payment[];
  attendances: Attendance[];
  notifications: Notification[];
  otps: Record<string, string>;
};

const DB_KEY = "gym_frontend_db_v1";

const toBase64Url = (value: string) =>
  btoa(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");

const makeToken = (user: User) => {
  const header = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = toBase64Url(
    JSON.stringify({
      id: user.id,
      sub: user.id,
      role: user.role,
      gymId: user.gymId,
      user: { id: user.id, role: user.role, gymId: user.gymId },
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
    }),
  );
  return `${header}.${payload}.frontend-signature`;
};

const parseToken = (token?: string | null) => {
  if (!token) return null;
  try {
    const decoded = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return decoded;
  } catch {
    return null;
  }
};

const seedDb = (): DB => {
  const now = new Date();
  const gyms: Gym[] = [
    { id: 1, name: "Downtown Gym", address: "Tashkent", isActive: true },
    { id: 2, name: "North Gym", address: "Yunusobod", isActive: true },
  ];
  const users: User[] = [
    {
      id: 1,
      role: "SUPER_ADMIN",
      firstName: "Super",
      lastName: "Admin",
      email: "admin@gym.uz",
      phone: "+998901111111",
      password: "123456",
      gymId: null,
      isActive: true,
    },
    {
      id: 2,
      role: "GYM_MANAGER",
      firstName: "Gym",
      lastName: "Manager",
      email: "manager@gym.uz",
      phone: "+998902222222",
      password: "123456",
      gymId: 1,
      isActive: true,
    },
    {
      id: 3,
      role: "MEMBER",
      firstName: "Alex",
      lastName: "Member",
      email: "member@gym.uz",
      phone: "+998903333333",
      password: "123456",
      gymId: 1,
      isActive: true,
      image_url: "",
    },
  ];
  const plans: Plan[] = [
    {
      id: 1,
      gymId: 1,
      name: "Standard",
      description: "Monthly plan",
      type: "TIME_BASED",
      durationDays: 30,
      sessionCount: 0,
      price: 300000,
      isActive: true,
      features: ["Gym access", "Locker"],
      tag: "Popular",
    },
    {
      id: 2,
      gymId: 1,
      name: "Premium",
      description: "Extended plan",
      type: "SESSION_BASED",
      durationDays: 60,
      sessionCount: 24,
      price: 550000,
      isActive: true,
      features: ["Gym access", "Sauna", "Pool"],
      tag: "Best Value",
    },
  ];
  const memberships: Membership[] = [
    {
      id: 1,
      userId: 3,
      gymId: 1,
      planId: 1,
      isActive: true,
      status: "ACTIVE",
      startDate: new Date(now.getTime() - 10 * 86400000).toISOString(),
      endDate: new Date(now.getTime() + 20 * 86400000).toISOString(),
    },
  ];
  const payments: Payment[] = [
    {
      id: 1,
      gym_id: 1,
      user_id: 3,
      membership_id: 1,
      amount: 300000,
      method: "CASH",
      received_by_id: 2,
      createdAt: new Date(now.getTime() - 9 * 86400000).toISOString(),
      status: "PAID",
    },
  ];
  const attendances: Attendance[] = [
    {
      id: 1,
      gymId: 1,
      userId: 3,
      membershipId: 1,
      checkInAt: new Date(now.getTime() - 2 * 86400000).toISOString(),
      createdAt: new Date(now.getTime() - 2 * 86400000).toISOString(),
    },
  ];
  const notifications: Notification[] = [
    {
      id: 1,
      userId: 3,
      title: "Welcome",
      message: "Welcome to your gym account",
      isRead: false,
      createdAt: now.toISOString(),
    },
  ];
  return { users, gyms, plans, memberships, payments, attendances, notifications, otps: {} };
};

const loadDb = (): DB => {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    const seeded = seedDb();
    localStorage.setItem(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    return JSON.parse(raw);
  } catch {
    const seeded = seedDb();
    localStorage.setItem(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }
};

const saveDb = (db: DB) => localStorage.setItem(DB_KEY, JSON.stringify(db));

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const readBody = async (init?: RequestInit) => {
  if (!init?.body) return {};
  if (typeof init.body === "string") {
    try {
      return JSON.parse(init.body);
    } catch {
      return {};
    }
  }
  if (init.body instanceof FormData) {
    const result: Record<string, string> = {};
    init.body.forEach((v, k) => (result[k] = String(v)));
    return result;
  }
  return {};
};

const nextId = (list: Array<{ id: number }>) =>
  (list.length ? Math.max(...list.map((x) => x.id)) : 0) + 1;

const getAuthUser = (db: DB, headers?: HeadersInit) => {
  const h = new Headers(headers);
  const token = (h.get("Authorization") || "").replace("Bearer ", "").trim();
  const payload = parseToken(token);
  if (!payload?.id) return null;
  return db.users.find((u) => u.id === Number(payload.id)) || null;
};

const normalizePath = (url: URL) => {
  const idx = url.pathname.indexOf("/api/");
  return idx >= 0 ? url.pathname.slice(idx) : url.pathname;
};

const monthLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short" });

export const installMockServer = () => {
  const nativeFetch = window.fetch.bind(window);
  if ((window as unknown as { __mockServerInstalled?: boolean }).__mockServerInstalled) return;
  (window as unknown as { __mockServerInstalled?: boolean }).__mockServerInstalled = true;

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const reqUrl = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    if (!reqUrl.includes("nt-gym-api.it-mahalla.uz")) return nativeFetch(input, init);

    const db = loadDb();
    const method = (init?.method || "GET").toUpperCase();
    const url = new URL(reqUrl);
    const path = normalizePath(url);
    const body = await readBody(init);
    const authUser = getAuthUser(db, init?.headers);

    if (path === "/api/auth/login" && method === "POST") {
      const login = String((body.email || body.phoneNumber || "")).toLowerCase();
      const user = db.users.find(
        (u) =>
          (u.email.toLowerCase() === login || u.phone === login) &&
          u.password === body.password,
      );
      if (!user) return jsonResponse({ message: "Login xatoligi" }, 401);
      return jsonResponse({ token: makeToken(user), user, role: user.role });
    }
    if ((path === "/api/auth/forgot-password" || path === "/api/auth/password/send-otp") && method === "POST") {
      const code = "123456";
      if (body.email) db.otps[String(body.email).toLowerCase()] = code;
      saveDb(db);
      return jsonResponse({ ok: true, message: "OTP sent", code });
    }
    if ((path === "/api/auth/reset-password" || path === "/api/auth/password/verify-otp") && method === "POST") {
      const email = String(body.email || "").toLowerCase();
      if (db.otps[email] && db.otps[email] !== String(body.otp || body.code)) {
        return jsonResponse({ message: "OTP xato" }, 400);
      }
      const user = db.users.find((u) => u.email.toLowerCase() === email);
      if (user && body.newPassword) user.password = body.newPassword;
      delete db.otps[email];
      saveDb(db);
      return jsonResponse({ ok: true });
    }

    if (!authUser && !path.startsWith("/api/auth/")) return jsonResponse({ message: "Unauthorized" }, 401);

    if (path === "/api/users/me" && method === "GET") return jsonResponse(authUser);
    if (path === "/api/notifications/unread-count" && method === "GET") {
      const count = db.notifications.filter((n) => n.userId === authUser!.id && !n.isRead).length;
      return jsonResponse({ count });
    }
    if (path === "/api/notifications/me" && method === "GET") {
      return jsonResponse(db.notifications.filter((n) => n.userId === authUser!.id));
    }
    if (path === "/api/notifications/read-all" && method === "PATCH") {
      db.notifications.forEach((n) => { if (n.userId === authUser!.id) n.isRead = true; });
      saveDb(db);
      return jsonResponse({ ok: true });
    }
    if (path === "/api/notifications/notify-gym-users" && method === "POST") {
      const targetUserIds: number[] = Array.isArray(body.userIds) ? body.userIds.map(Number) : [];
      targetUserIds.forEach((userId) => {
        db.notifications.unshift({
          id: nextId(db.notifications),
          userId,
          title: body.title || "Notification",
          message: body.message || "",
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      });
      saveDb(db);
      return jsonResponse({ ok: true, sent: targetUserIds.length });
    }
    if (path.match(/^\/api\/notifications\/\d+\/read$/) && method === "PATCH") {
      const id = Number(path.split("/")[3]);
      const n = db.notifications.find((x) => x.id === id);
      if (n) n.isRead = true;
      saveDb(db);
      return jsonResponse({ ok: true });
    }

    if (path === "/api/users/get-my-gym-users" && method === "GET") {
      const gymId = authUser!.gymId || 1;
      return jsonResponse(db.users.filter((u) => u.role === "MEMBER" && u.gymId === gymId));
    }
    if (path.match(/^\/api\/users\/by-email\/.+$/) && method === "GET") {
      const email = decodeURIComponent(path.split("/").slice(4).join("/"));
      const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!user) return jsonResponse({ message: "Not found" }, 404);
      return jsonResponse(user);
    }
    if (path === "/api/users" && method === "GET") return jsonResponse(db.users);
    if ((path === "/api/users" || path === "/api/users/create-gym-manager") && method === "POST") {
      const id = nextId(db.users);
      const role: Role = path.includes("create-gym-manager") ? "GYM_MANAGER" : "MEMBER";
      const user: User = {
        id,
        role,
        firstName: body.first_name || body.firstName || "New",
        lastName: body.last_name || body.lastName || "User",
        email: body.email || `user${id}@gym.uz`,
        phone: body.phone || "",
        password: body.password || "123456",
        gymId: Number(body.gym_id || body.gymId || authUser!.gymId || 1),
        isActive: true,
        image_url: body.photo || body.image_url || "",
      };
      db.users.push(user);
      db.notifications.push({
        id: nextId(db.notifications),
        userId: user.id,
        title: "Account Created",
        message: "Your account is ready",
        isRead: false,
        createdAt: new Date().toISOString(),
      });
      saveDb(db);
      return jsonResponse(user, 201);
    }
    if (path.match(/^\/api\/users\/activate\/\d+$/) && method === "POST") {
      const id = Number(path.split("/").pop());
      const user = db.users.find((u) => u.id === id);
      if (!user) return jsonResponse({ message: "Not found" }, 404);
      user.isActive = !user.isActive;
      saveDb(db);
      return jsonResponse(user);
    }
    if (path.match(/^\/api\/users\/\d+\/change-password$/) && method === "POST") {
      const id = Number(path.split("/")[3]);
      const user = db.users.find((u) => u.id === id);
      if (!user) return jsonResponse({ message: "Not found" }, 404);
      user.password = body.newPassword || user.password;
      saveDb(db);
      return jsonResponse({ ok: true });
    }
    if (path.match(/^\/api\/users\/\d+$/) && method === "GET") {
      const id = Number(path.split("/").pop());
      const user = db.users.find((u) => u.id === id);
      if (!user) return jsonResponse({ message: "Not found" }, 404);
      return jsonResponse(user);
    }
    if (path.match(/^\/api\/users\/\d+$/) && method === "PATCH") {
      const id = Number(path.split("/").pop());
      const user = db.users.find((u) => u.id === id);
      if (!user) return jsonResponse({ message: "Not found" }, 404);
      Object.assign(user, {
        firstName: body.first_name ?? body.firstName ?? user.firstName,
        lastName: body.last_name ?? body.lastName ?? user.lastName,
        phone: body.phone ?? user.phone,
        email: body.email ?? user.email,
        image_url: body.image_url ?? body.photo ?? user.image_url,
      });
      saveDb(db);
      return jsonResponse(user);
    }
    if (path.match(/^\/api\/users\/\d+$/) && method === "DELETE") {
      const id = Number(path.split("/").pop());
      db.users = db.users.filter((u) => u.id !== id);
      saveDb(db);
      return jsonResponse({ ok: true });
    }

    if (path === "/api/upload" && method === "POST") {
      const filename = `upload-${Date.now()}.png`;
      return jsonResponse({ filename, image_url: `/uploads/${filename}` });
    }

    if (path === "/api/gyms" && method === "GET") return jsonResponse(db.gyms);
    if (path === "/api/gyms" && method === "POST") {
      const gym = { id: nextId(db.gyms), name: body.name || "New Gym", isActive: true, address: body.address || "" };
      db.gyms.push(gym);
      saveDb(db);
      return jsonResponse(gym, 201);
    }
    if (path.match(/^\/api\/gyms\/\d+$/) && method === "DELETE") {
      const id = Number(path.split("/").pop());
      db.gyms = db.gyms.filter((g) => g.id !== id);
      saveDb(db);
      return jsonResponse({ ok: true });
    }

    if (path === "/api/membership-plans" && method === "GET") {
      const gymId = Number(url.searchParams.get("gym_id") || 0);
      const plans = gymId ? db.plans.filter((p) => p.gymId === gymId) : db.plans;
      return jsonResponse(plans.map((p) => ({ ...p, gym: db.gyms.find((g) => g.id === p.gymId) })));
    }
    if (path === "/api/membership-plans" && method === "POST") {
      const plan: Plan = {
        id: nextId(db.plans),
        gymId: Number(body.gym_id || 1),
        name: body.name || "Plan",
        description: body.description || "",
        tag: body.tag || null,
        type: body.type || "TIME_BASED",
        durationDays: Number(body.duration_days ?? body.durationDays ?? 30),
        sessionCount: Number(body.session_count ?? body.sessionCount ?? 0),
        price: Number(body.price || 0),
        isActive: true,
        features: Array.isArray(body.features) ? body.features : [],
      };
      db.plans.push(plan);
      saveDb(db);
      return jsonResponse(plan, 201);
    }
    if (path.match(/^\/api\/membership-plans\/\d+$/) && method === "PATCH") {
      const id = Number(path.split("/").pop());
      const plan = db.plans.find((p) => p.id === id);
      if (!plan) return jsonResponse({ message: "Not found" }, 404);
      Object.assign(plan, {
        name: body.name ?? plan.name,
        description: body.description ?? plan.description,
        type: body.type ?? plan.type,
        durationDays: Number(body.duration_days ?? body.durationDays ?? plan.durationDays),
        sessionCount: Number(body.session_count ?? body.sessionCount ?? plan.sessionCount),
        price: Number(body.price ?? plan.price),
        gymId: Number(body.gym_id ?? body.gymId ?? plan.gymId),
        features: Array.isArray(body.features) ? body.features : plan.features,
      });
      saveDb(db);
      return jsonResponse(plan);
    }
    if (path.match(/^\/api\/membership-plans\/\d+$/) && method === "POST") {
      const id = Number(path.split("/").pop());
      const plan = db.plans.find((p) => p.id === id);
      if (!plan) return jsonResponse({ message: "Not found" }, 404);
      plan.isActive = !plan.isActive;
      saveDb(db);
      return jsonResponse(plan);
    }
    if (path.match(/^\/api\/membership-plans\/\d+$/) && method === "DELETE") {
      const id = Number(path.split("/").pop());
      db.plans = db.plans.filter((p) => p.id !== id);
      saveDb(db);
      return jsonResponse({ ok: true });
    }

    if (path === "/api/user-memberships" && method === "GET") {
      const userId = Number(url.searchParams.get("user_id") || 0);
      const gymId = Number(url.searchParams.get("gym_id") || 0);
      let items = db.memberships;
      if (userId) items = items.filter((m) => m.userId === userId);
      if (gymId) items = items.filter((m) => m.gymId === gymId);
      return jsonResponse(items.map((m) => ({ ...m, plan_id: m.planId, plan: db.plans.find((p) => p.id === m.planId) })));
    }
    if (path === "/api/user-memberships" && method === "POST") {
      const plan = db.plans.find((p) => p.id === Number(body.plan_id));
      const start = new Date(body.start_date || Date.now());
      const end = new Date(start.getTime() + (plan?.durationDays || 30) * 86400000);
      const membership: Membership = {
        id: nextId(db.memberships),
        userId: Number(body.user_id),
        gymId: Number(body.gym_id || 1),
        planId: Number(body.plan_id),
        isActive: true,
        status: "ACTIVE",
        startDate: start.toISOString(),
        endDate: end.toISOString(),
      };
      db.memberships.push(membership);
      saveDb(db);
      return jsonResponse({ ...membership, plan_id: membership.planId }, 201);
    }
    if (path.match(/^\/api\/user-memberships\/\d+$/) && method === "PATCH") {
      const id = Number(path.split("/").pop());
      const membership = db.memberships.find((m) => m.id === id);
      if (!membership) return jsonResponse({ message: "Not found" }, 404);
      if (body.plan_id) membership.planId = Number(body.plan_id);
      saveDb(db);
      return jsonResponse({ ...membership, plan_id: membership.planId });
    }

    if (path === "/api/payments" && method === "GET") {
      const userId = Number(url.searchParams.get("user_id") || 0);
      let list = db.payments;
      if (userId) list = list.filter((p) => p.user_id === userId);
      return jsonResponse(list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)));
    }
    if (path === "/api/payments" && method === "POST") {
      const payment: Payment = {
        id: nextId(db.payments),
        gym_id: Number(body.gym_id),
        user_id: Number(body.user_id),
        membership_id: Number(body.membership_id),
        amount: Number(body.amount),
        method: body.method || "CASH",
        received_by_id: Number(body.received_by_id || authUser!.id),
        createdAt: new Date().toISOString(),
        status: "PAID",
      };
      db.payments.unshift(payment);
      saveDb(db);
      return jsonResponse(payment, 201);
    }

    if (path === "/api/attendances" && method === "GET") {
      const userId = Number(url.searchParams.get("user_id") || url.searchParams.get("userId") || 0);
      const gymId = Number(url.searchParams.get("gym_id") || 0);
      let list = db.attendances;
      if (userId) list = list.filter((a) => a.userId === userId);
      if (gymId) list = list.filter((a) => a.gymId === gymId);
      return jsonResponse(list.map((a) => ({ ...a, userId: a.userId, gymId: a.gymId, membership: { plan: db.plans.find((p) => p.id === db.memberships.find((m) => m.id === a.membershipId)?.planId) } })));
    }
    if (path === "/api/attendances/check-in" && method === "POST") {
      const attendance: Attendance = {
        id: nextId(db.attendances),
        gymId: Number(body.gym_id),
        userId: Number(body.user_id),
        membershipId: Number(body.membership_id),
        checkInAt: body.check_in_at || new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };
      db.attendances.unshift(attendance);
      saveDb(db);
      return jsonResponse(attendance, 201);
    }

    if (path === "/api/reports/super-admin" && method === "GET") {
      const totalRevenue = db.payments.reduce((s, p) => s + p.amount, 0);
      const top = db.gyms.map((g) => {
        const gymRevenue = db.payments.filter((p) => p.gym_id === g.id).reduce((s, p) => s + p.amount, 0);
        return { name: g.name, manager: db.users.find((u) => u.role === "GYM_MANAGER" && u.gymId === g.id)?.firstName || "Manager", totalRevenue: `${gymRevenue} UZS` };
      });
      return jsonResponse({
        total_gyms: db.gyms.length,
        total_users: db.users.length,
        total_revenue: `${totalRevenue} UZS`,
        top_performing_gyms: top,
      });
    }
    if (path === "/api/reports/gym-manager/revenue-chart" && method === "GET") {
      const gymId = Number(url.searchParams.get("gym_id") || 1);
      const byMonth = new Map<string, number>();
      db.payments.filter((p) => p.gym_id === gymId).forEach((p) => {
        const m = monthLabel(p.createdAt);
        byMonth.set(m, (byMonth.get(m) || 0) + p.amount);
      });
      return jsonResponse(Array.from(byMonth.entries()).map(([month, amount]) => ({ month, amount })));
    }
    if (path === "/api/reports/gym-manager" && method === "GET") {
      const gymId = Number(url.searchParams.get("gym_id") || 1);
      const members = db.users.filter((u) => u.gymId === gymId && u.role === "MEMBER" && u.isActive);
      const today = new Date().toDateString();
      const todayAttendance = db.attendances.filter((a) => new Date(a.checkInAt).toDateString() === today).length;
      const revenue = db.payments.filter((p) => p.gym_id === gymId).reduce((s, p) => s + p.amount, 0);
      const expiring = db.memberships
        .filter((m) => m.gymId === gymId && m.isActive)
        .map((m) => {
          const user = db.users.find((u) => u.id === m.userId)!;
          const daysLeft = Math.max(0, Math.ceil((+new Date(m.endDate) - Date.now()) / 86400000));
          return { id: user.id, firstName: user.firstName, lastName: user.lastName, phone: user.phone, endDate: m.endDate, daysLeft, name: `${user.firstName} ${user.lastName}`, email: user.email };
        })
        .filter((x) => x.daysLeft <= 10);
      return jsonResponse({
        monthly_revenue: String(revenue),
        active_members_count: members.length,
        today_attendance_count: todayAttendance,
        users_expiring_soon: expiring,
      });
    }
    if (path === "/api/reports/gym-manager-stats" && method === "GET") {
      const gymId = Number(url.searchParams.get("gym_id") || 1);
      const weekly = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(Date.now() - (6 - i) * 86400000);
        const count = db.attendances.filter((a) => a.gymId === gymId && new Date(a.checkInAt).toDateString() === d.toDateString()).length;
        return { date: d.toISOString(), count };
      });
      const todayCount = weekly[weekly.length - 1].count;
      return jsonResponse({
        stats: {
          attendance: { value: todayCount, target: 20, percent_change: 8 },
          new_members: { value: 3, percent_change: 12 },
        },
        heatmap: weekly,
        active_members_total: db.users.filter((u) => u.role === "MEMBER" && u.gymId === gymId && u.isActive).length,
      });
    }
    if (path === "/api/reports/member/me" && method === "GET") {
      const userId = Number(url.searchParams.get("user_id") || authUser!.id);
      const membership = db.memberships.find((m) => m.userId === userId && m.isActive);
      const plan = membership ? db.plans.find((p) => p.id === membership.planId) : null;
      const gym = membership ? db.gyms.find((g) => g.id === membership.gymId) : null;
      return jsonResponse({
        current_plan: {
          plan: plan?.name || "No plan",
          gym: gym?.name || "-",
          days_left: membership ? Math.max(0, Math.ceil((+new Date(membership.endDate) - Date.now()) / 86400000)) : 0,
          end_date: membership?.endDate || "",
        },
        last_visits: db.attendances.filter((a) => a.userId === userId).slice(0, 5).map((a) => ({ gym: gym?.name || "-", date: a.checkInAt })),
        payments: db.payments.filter((p) => p.user_id === userId).slice(0, 5).map((p) => ({ date: p.createdAt, amount: String(p.amount), status: p.status })),
        stats: { workouts: db.attendances.filter((a) => a.userId === userId).length, calories: 1200, hours: "14" },
      });
    }
    if (path === "/api/reports/member" && method === "GET") {
      const userId = Number(url.searchParams.get("userId") || authUser!.id);
      const user = db.users.find((u) => u.id === userId)!;
      const membership = db.memberships.find((m) => m.userId === userId && m.isActive);
      const plan = membership ? db.plans.find((p) => p.id === membership.planId) : null;
      return jsonResponse({
        user,
        membership: {
          plan: plan?.name || "No Plan",
          status: membership?.status || "INACTIVE",
          expiresAt: membership?.endDate || "-",
        },
        attendance: {
          totalVisits: db.attendances.filter((a) => a.userId === userId).length,
          streak: 3,
        },
        stats: { workouts: 8, calories: 2300, hours: 11 },
        payments: db.payments.filter((p) => p.user_id === userId),
      });
    }

    return jsonResponse({ message: `Not mocked: ${method} ${path}` }, 404);
  };
};
