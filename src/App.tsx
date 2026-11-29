import { lazy, Suspense, useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Compass,
  Dna,
  FileText,
  Flag,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  Target,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { StoreProvider, go, useStore } from "./store";
import { approvedSkills, careers } from "./data";
import { Button, Logo, Modal, Toast } from "./components";
import { Chatbot } from "./components/Chatbot";
const Overview = lazy(() => import("./pages/Overview"));
const CareerDetail = lazy(() =>
  import("./pages/Careers").then((m) => ({ default: m.CareerDetail })),
);
const CareerList = lazy(() => import("./pages/Careers").then((m) => ({ default: m.CareerList })));
const Comparison = lazy(() => import("./pages/Careers").then((m) => ({ default: m.Comparison })));
const Experience = lazy(() =>
  import("./pages/Experience").then((m) => ({ default: m.Experience })),
);
const ProfilePage = lazy(() =>
  import("./pages/Experience").then((m) => ({ default: m.ProfilePage })),
);
const SkillDNA = lazy(() => import("./pages/Experience").then((m) => ({ default: m.SkillDNA })));
const Gaps = lazy(() => import("./pages/Learning").then((m) => ({ default: m.Gaps })));
const Roadmap = lazy(() => import("./pages/Learning").then((m) => ({ default: m.Roadmap })));
const ResumeBuilder = lazy(() => import("./pages/Resume"));
const Mentorship = lazy(() => import("./pages/Discover").then((m) => ({ default: m.Mentorship })));
const Family = lazy(() => import("./pages/Family"));
const Opportunities = lazy(() =>
  import("./pages/Discover").then((m) => ({ default: m.Opportunities })),
);
const Settings = lazy(() => import("./pages/Settings"));
const Landing = lazy(() => import("./pages/Landing").then((m) => ({ default: m.Landing })));
const Login = lazy(() => import("./pages/Landing").then((m) => ({ default: m.Login })));

export const navigation = [
  { id: "overview", title: "Overview", icon: LayoutDashboard },
  { id: "experience", title: "My Experience", icon: UserRound },
  { id: "skilldna", title: "SkillDNA", icon: Dna },
  { id: "careers", title: "Career Match", icon: Compass },
  { id: "gaps", title: "Skill Gap Analysis", icon: Target },
  { id: "roadmap", title: "Learning Roadmap", icon: BookOpen },
  { id: "resume", title: "Resume Builder", icon: FileText },
  { id: "mentorship", title: "Mentorship", icon: Users },
  { id: "family", title: "Family & Support", icon: HeartHandshake },
  { id: "opportunities", title: "Opportunities", icon: BriefcaseBusiness },
];
function Workspace() {
  const { state, toast } = useStore();
  const [path, setPath] = useState(window.location.hash.slice(1) || "overview");
  const [mobile, setMobile] = useState(false),
    [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState(false),
    [query, setQuery] = useState(""),
    [notifications, setNotifications] = useState(false),
    [help, setHelp] = useState(false);
  const [page, param] = path.split("/");
  useEffect(() => {
    const handler = () => {
      setPath(window.location.hash.slice(1) || "overview");
      setMobile(false);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearch((s) => !s);
      }
      if (e.key === "Escape") setMobile(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  useEffect(() => {
    if (page.startsWith("landing-")) {
      document.getElementById(page)?.scrollIntoView({ behavior: "smooth" });
    }
    document.title = `${navigation.find((n) => n.id === page)?.title || (page.startsWith("landing") ? "From Service to Success" : page === "login" ? "Explore Demo" : page === "settings" ? "Settings" : page === "profile" ? "Your Profile" : "Career Comparison")} · SkillDNA AI`;
  }, [page]);
  const logout = () => {
    sessionStorage.removeItem("skilldna-session");
    go("login");
    toast("Demo session ended. Your progress is still saved in this browser.");
  };
  const render = () => {
    switch (page) {
      case "overview":
        return <Overview />;
      case "experience":
        return <Experience />;
      case "skilldna": {
        let selected: string | undefined;
        try {
          selected = param ? decodeURIComponent(param) : undefined;
        } catch {
          selected = undefined;
        }
        return <SkillDNA key={param || "map"} selectedFromRoute={selected} />;
      }
      case "careers":
        return param ? <CareerDetail id={param} /> : <CareerList />;
      case "compare":
        return <Comparison />;
      case "gaps":
        return <Gaps />;
      case "roadmap":
        return <Roadmap />;
      case "resume":
        return <ResumeBuilder />;
      case "mentorship":
        return <Mentorship />;
      case "family":
        return <Family />;
      case "opportunities":
        return <Opportunities />;
      case "settings":
        return <Settings />;
      case "profile":
        return <ProfilePage />;
      default:
        return (
          <div className="empty">
            <Compass size={32} />
            <h1>Let’s find your way back.</h1>
            <p>This page isn’t in your workspace.</p>
            <Button onClick={() => go("overview")}>
              Back to Overview <ArrowRight size={16} />
            </Button>
          </div>
        );
    }
  };
  if (page === "login")
    return (
      <>
        <Login />
        <Toast />
      </>
    );
  if (page.startsWith("landing"))
    return (
      <>
        <Landing />
        <Toast />
      </>
    );
  const current = navigation.find((n) => n.id === page);
  const initials = state.profile.name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("");
  const target = careers.find((c) => c.id === state.target) || careers[0];
  const searchPages = [
    ...navigation,
    { id: "settings", title: "Settings", icon: SettingsIcon },
    { id: "profile", title: "My Profile", icon: UserRound },
  ].filter((n) => n.title.toLowerCase().includes(query.toLowerCase()));
  const searchCareers = careers.filter((c) =>
    `${c.title} ${c.industry}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      {mobile && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <div className="sidebar-brand">
          <Logo compact={collapsed} />
          <button
            className="icon-btn mobile-only"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          >
            <X size={19} />
          </button>
        </div>
        <div className="workspace-switch">
          <span className="workspace-emblem">
            <ShieldCheck size={19} />
          </span>
          <div>
            <strong>My transition workspace</strong>
            <small>
              <span className="tiny-dot" />
              Personal demo
            </small>
          </div>
          <span className="workspace-key">⌘ K</span>
        </div>
        <div className="nav-section-label">YOUR NEXT CHAPTER</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navigation.map((item, i) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={
                page === item.id || (page === "compare" && item.id === "careers") ? "active" : ""
              }
              aria-current={page === item.id ? "page" : undefined}
              title={collapsed ? item.title : undefined}
            >
              <item.icon size={18} strokeWidth={1.7} />
              <span>{item.title}</span>
              {item.id === "skilldna" && (
                <span className="nav-number">{approvedSkills(state).length}</span>
              )}
              {i === 0 && <ChevronRight className="nav-chevron" size={15} />}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {state.showTips && (
            <div className="mission-card">
              <div>
                <Flag size={17} />
                <span>ONE STEP CLOSER.</span>
              </div>
              <h3>
                Your next chapter
                <br />
                is worth building.
              </h3>
              <p>
                A little progress today.
                <br />A new possibility tomorrow.
              </p>
              <a href="#roadmap">
                Keep moving forward <ArrowUpRight size={15} />
              </a>
            </div>
          )}
          <nav className="sidebar-secondary" aria-label="Workspace settings">
            <a href="#settings" className={page === "settings" ? "active" : ""}>
              <SettingsIcon size={18} strokeWidth={1.7} />
              <span>Settings</span>
            </a>
            <button onClick={() => setHelp(true)}>
              <CircleHelp size={18} strokeWidth={1.7} />
              <span>Help & demo guide</span>
              <ArrowUpRight size={13} />
            </button>
          </nav>
          <div className="sidebar-user">
            <a href="#profile" className="profile-shortcut">
              <span className="avatar">{initials}</span>
              <span>
                <strong>{state.profile.name}</strong>
                <small>Building what’s next</small>
              </span>
            </a>
            <button
              className="icon-btn collapse-btn"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </button>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-btn mobile-only"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={21} />
            </button>
            <span className="breadcrumb-icon">
              {current ? <current.icon size={16} /> : <SettingsIcon size={16} />}
            </span>
            <span>My workspace</span>
            <ChevronRight size={13} />
            <strong>
              {current?.title ||
                (page === "settings"
                  ? "Settings"
                  : page === "profile"
                    ? "My Profile"
                    : "Career Comparison")}
            </strong>
            {param && page === "careers" && (
              <>
                <ChevronRight size={13} />
                <a href={`#careers/${param}`}>
                  {careers.find((c) => c.id === param)?.title || "Career"}
                </a>
              </>
            )}
          </div>
          <div className="topbar-actions">
            <button
              className="top-search"
              onClick={() => {
                setSearch(true);
                setQuery("");
              }}
            >
              <Search size={16} />
              <span>Search anything...</span>
              <kbd>⌘ K</kbd>
            </button>
            <span className="top-divider" />
            <button
              className="icon-btn notification-btn"
              aria-label="Open notifications"
              onClick={() => setNotifications(true)}
            >
              <Bell size={18} strokeWidth={1.7} />
              {state.notifications && <i />}
            </button>
            <details className="profile-dropdown">
              <summary aria-label="Open profile menu">
                <span className="avatar small">{initials}</span>
                <ChevronDown size={12} />
              </summary>
              <div>
                <span className="mini-label">LOCAL DEMO SESSION</span>
                <strong>{state.profile.name}</strong>
                <a
                  href="#profile"
                  onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}
                >
                  <UserRound size={15} />
                  Your profile
                </a>
                <a
                  href="#settings"
                  onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}
                >
                  <SettingsIcon size={15} />
                  Preferences
                </a>
                <a href="#landing">
                  <ArrowUpRight size={15} />
                  Product website
                </a>
                <button onClick={logout}>
                  <LogOut size={15} />
                  Log out of demo
                </button>
              </div>
            </details>
          </div>
        </header>
        <main id="main-content" className="main-content" tabIndex={-1} key={page}>
          {render()}
        </main>
      </div>
      <Toast />
      <Chatbot />
      {search && (
        <Modal title="Find your next step." onClose={() => setSearch(false)}>
          <label className="search-field modal-search">
            <Search size={18} />
            <input
              autoFocus
              placeholder="Search pages, careers, or skills..."
              aria-label="Search workspace"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="search-results">
            <h3 className="mini-label">PAGES</h3>
            {searchPages.map((n) => (
              <a href={`#${n.id}`} key={n.id} onClick={() => setSearch(false)}>
                <n.icon size={17} />
                {n.title}
                <ArrowUpRight size={14} />
              </a>
            ))}
            <h3 className="mini-label">CAREER PATHS</h3>
            {searchCareers.slice(0, 5).map((c) => (
              <a href={`#careers/${c.id}`} key={c.id} onClick={() => setSearch(false)}>
                <Compass size={17} />
                {c.title}
                <ArrowUpRight size={14} />
              </a>
            ))}
            {query &&
              approvedSkills(state)
                .filter((s) => s.toLowerCase().includes(query.toLowerCase()))
                .map((s) => (
                  <a
                    href={`#skilldna/${encodeURIComponent(s)}`}
                    key={s}
                    onClick={() => setSearch(false)}
                  >
                    <Dna size={17} />
                    {s}
                    <ArrowUpRight size={14} />
                  </a>
                ))}
            {!searchPages.length &&
              !searchCareers.length &&
              !approvedSkills(state).some((s) => s.toLowerCase().includes(query.toLowerCase())) && (
                <p className="body-copy">
                  No results yet. Try “career”, “leadership”, or “settings”.
                </p>
              )}
          </div>
        </Modal>
      )}
      {notifications && (
        <Modal title="Your transition, in motion." onClose={() => setNotifications(false)}>
          {state.notifications ? (
            <div className="notification-list">
              {state.activity.map((activity, i) => (
                <div key={i}>
                  <span className="stat-icon">
                    <Check size={17} />
                  </span>
                  <div>
                    <strong>{activity}</strong>
                    <small>Local demo activity</small>
                  </div>
                </div>
              ))}
              <a
                href="#roadmap"
                className="notification-action"
                onClick={() => setNotifications(false)}
              >
                <BookOpen size={18} />
                <span>Your next step toward {target.title} is waiting.</span>
                <ArrowUpRight size={15} />
              </a>
            </div>
          ) : (
            <p className="body-copy">
              Notifications are paused. You can turn them back on in Settings.
            </p>
          )}
          <div className="modal-actions">
            <a className="text-link" href="#settings" onClick={() => setNotifications(false)}>
              Notification preferences <ArrowUpRight size={15} />
            </a>
          </div>
        </Modal>
      )}
      {help && (
        <Modal title="A quick guide to your next chapter." onClose={() => setHelp(false)}>
          <div className="help-steps">
            {[
              {
                title: "01 · Start with your experience",
                text: "Edit your fictional profile and review your general, unclassified responsibilities.",
              },
              {
                title: "02 · Make your SkillDNA yours",
                text: "Review suggested skills, add strengths, and explore civilian connections.",
              },
              {
                title: "03 · Choose a direction",
                text: "Compare careers, select a target, and follow its tailored gap analysis and roadmap.",
              },
              {
                title: "04 · Tell your story",
                text: "Build a truthful resume and explore fictional mentors and opportunities.",
              },
            ].map((s) => (
              <div key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
          <div className="privacy-note">
            <ShieldCheck size={21} />
            <p>
              This is a frontend demo, not real AI or authentication. Everything saves in this
              browser. Reset anytime in Settings.
            </p>
          </div>
          <div className="modal-actions">
            <Button
              onClick={() => {
                setHelp(false);
                go("experience");
              }}
            >
              Start with my experience <ArrowRight size={15} />
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
export default function App() {
  return (
    <StoreProvider>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to content
      </a>
      <Suspense
        fallback={
          <div className="loading-workspace" role="status">
            <Dna size={28} strokeWidth={1.5} />
            <span>Preparing your next chapter...</span>
          </div>
        }
      >
        <Workspace />
      </Suspense>
    </StoreProvider>
  );
}
