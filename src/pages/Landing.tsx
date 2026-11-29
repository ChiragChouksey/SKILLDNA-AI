import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Dna,
  Eye,
  EyeOff,
  FileText,
  HeartHandshake,
  Layers3,
  ShieldCheck,
  Target,
} from "lucide-react";
import { careers, initialState } from "../data";
import {
  createUser,
  DEMO_ACCOUNT,
  findUser,
  validateEmail,
  validateName,
  validatePassword,
} from "../auth";
import { useStore, go } from "../store";
import { Button, DemoNotice, DNA, Logo, Progress, SkillGraph, Tag } from "../components";

export function enterDemo() {
  sessionStorage.setItem("skilldna-session", "demo");
  go("overview");
}
export function Landing() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <Logo />
        <div>
          <a href="#landing-how">How it works</a>
          <a href="#landing-skills">Your potential</a>
          <a href="#landing-why">Why SkillDNA</a>
        </div>
        <div>
          <a className="text-link" href="#login">
            Demo log in
          </a>
          <Button onClick={enterDemo}>
            Explore Demo <ArrowUpRight size={15} />
          </Button>
        </div>
      </nav>
      <main>
        <section className="landing-hero">
          <div>
            <div className="eyebrow">
              <span className="tiny-dot" />
              FROM SERVICE TO SUCCESS.
            </div>
            <h1>
              Your Service Built Skills.
              <br />
              Let’s Build Your
              <br />
              <em>Next Mission.</em>
            </h1>
            <p>
              Your military experience has prepared you with valuable skills. Discover how your
              leadership, discipline, technical expertise, and problem-solving abilities translate
              into meaningful civilian careers.
            </p>
            <div className="landing-ctas">
              <Button onClick={enterDemo}>
                Discover Your SkillDNA <ArrowUpRight size={17} />
              </Button>
              <a href="#landing-how" className="text-link">
                Explore the Platform <ArrowRight size={16} />
              </a>
            </div>
            <div className="landing-trust">
              <ShieldCheck size={15} />
              Your experience has value. Your future has possibility.
            </div>
          </div>
          <div className="landing-dna">
            <DNA />
            <span className="dna-chip chip-one">
              <Dna size={16} />
              Leadership
            </span>
            <span className="dna-chip chip-two">
              <Target size={16} />A new direction
            </span>
            <div className="visual-number">01 — YOUR EXPERIENCE, REIMAGINED</div>
          </div>
        </section>
        <div className="landing-strip">
          <span>BUILT THROUGH SERVICE.</span>
          <span>RECOGNIZED AS STRENGTH.</span>
          <span>READY FOR OPPORTUNITY.</span>
        </div>
        <section className="landing-challenge">
          <div className="eyebrow">A DIFFERENT UNIFORM. THE SAME POTENTIAL.</div>
          <h2>
            Starting a new career shouldn’t
            <br />
            mean starting from zero.
          </h2>
          <p>
            You’ve led people. Solved difficult problems. Kept things moving.
            <br />
            The challenge isn’t a lack of experience. It’s finding the words—and the path—to carry
            it forward.
          </p>
        </section>
        <section id="landing-how" className="landing-section">
          <div className="landing-section-head">
            <div>
              <span className="eyebrow">FROM WHAT YOU’VE DONE TO WHAT’S NEXT.</span>
              <h2>A clearer path forward.</h2>
            </div>
            <p>
              Understand your strengths. Explore your options.
              <br />
              Take the next step with purpose.
            </p>
          </div>
          <div className="how-grid">
            {[
              {
                icon: Layers3,
                title: "Start with your experience",
                text: "Tell your story in your own words. Keep it general, unclassified, and focused on professional responsibilities.",
              },
              {
                icon: Dna,
                title: "Discover your SkillDNA",
                text: "Review the transferable skills behind your experience and see how they connect to civilian work.",
              },
              {
                icon: Compass,
                title: "Build your next chapter",
                text: "Explore careers, identify development areas, and follow a practical roadmap that moves with you.",
              },
            ].map((item, i) => (
              <div key={item.title}>
                <div>
                  <item.icon size={26} strokeWidth={1.4} />
                  <span>0{i + 1}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </section>
        <section id="landing-skills" className="landing-feature">
          <div className="landing-product-preview">
            <div className="preview-title">
              <Dna size={18} />
              Your SkillDNA<Tag>Interactive skill map</Tag>
            </div>
            <SkillGraph skills={initialState.skills} onSelect={() => enterDemo()} />
            <div className="graph-footer">
              <span>
                <i className="legend-dot" />
                Your experience, connected.
              </span>
            </div>
          </div>
          <div>
            <span className="eyebrow">UNDERSTAND WHAT YOU BRING.</span>
            <h2>
              Skills that travel
              <br />
              beyond service.
            </h2>
            <p>
              Leadership. Communication. Adaptability. Your service may have helped you develop
              strengths that matter in the civilian world. See the connections—and make them your
              own.
            </p>
            <a
              className="text-link"
              href="#skilldna"
              onClick={() => sessionStorage.setItem("skilldna-session", "demo")}
            >
              Discover your transferable skills <ArrowUpRight size={16} />
            </a>
          </div>
        </section>
        <section className="landing-section">
          <div className="landing-section-head">
            <div>
              <span className="eyebrow">MORE THAN A JOB TITLE.</span>
              <h2>See where your strengths belong.</h2>
            </div>
            <a href="#careers" className="text-link">
              Explore career opportunities <ArrowUpRight size={16} />
            </a>
          </div>
          <div className="landing-careers">
            {careers.slice(0, 3).map((c, i) => (
              <a href={`#careers/${c.id}`} key={c.id}>
                <span className="eyebrow">
                  0{i + 1} / {c.industry}
                </span>
                <h3>{c.title}</h3>
                <p>{c.description}</p>
                <span className="text-link">
                  Explore this path <ArrowUpRight size={16} />
                </span>
              </a>
            ))}
          </div>
        </section>
        <section className="landing-growth">
          <div>
            <span className="eyebrow">A PLAN THAT BUILDS ON YOUR FOUNDATION.</span>
            <h2>
              Know your gaps.
              <br />
              Own your growth.
            </h2>
            <p>
              Understand the skills you have and the ones you’d like to develop. Turn “what’s
              missing?” into “what’s next?” with a practical learning roadmap.
            </p>
            <div className="landing-ctas">
              <Button onClick={() => go("gaps")}>
                Understand your skill gaps <ArrowUpRight size={16} />
              </Button>
              <a className="text-link" href="#roadmap">
                Build your roadmap <ArrowRight size={16} />
              </a>
            </div>
          </div>
          <div className="landing-roadmap">
            {[
              "Recognize your transferable strengths",
              "Build one new business skill",
              "Tell your professional story",
            ].map((s, i) => (
              <div key={s}>
                <span>{i === 0 ? <Check size={17} /> : `0${i + 1}`}</span>
                <div>
                  <Tag>{["YOUR FOUNDATION", "YOUR DEVELOPMENT", "YOUR NEXT CHAPTER"][i]}</Tag>
                  <h3>{s}</h3>
                </div>
              </div>
            ))}
            <Progress value={33} />
            <p>A practical plan. A pace that works for you.</p>
          </div>
        </section>
        <section id="landing-why" className="landing-section why-section">
          <div className="eyebrow">WHY SKILLDNA AI</div>
          <h2>
            Built around people.
            <br />
            Grounded in possibility.
          </h2>
          <div className="why-grid">
            {[
              {
                icon: ShieldCheck,
                title: "Dignity, not a deficit",
                text: "Your experience is the starting point, not something to leave behind.",
              },
              {
                icon: FileText,
                title: "Your story, truthfully told",
                text: "Translate experience into civilian language without inventing qualifications.",
              },
              {
                icon: HeartHandshake,
                title: "A whole transition",
                text: "Connect self-discovery, learning, mentorship exploration, and career opportunities.",
              },
            ].map((v) => (
              <div key={v.title}>
                <v.icon size={26} strokeWidth={1.3} />
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="landing-final">
          <span className="eyebrow">THE NEXT CHAPTER IS YOURS.</span>
          <h2>
            Your service was a beginning.
            <br />
            Not the limit of your potential.
          </h2>
          <Button onClick={enterDemo}>
            Discover Your SkillDNA <ArrowUpRight size={17} />
          </Button>
          <p>No account. No API keys. Just a new perspective.</p>
        </section>
      </main>
      <footer className="landing-footer">
        <Logo />
        <span>A more human-centered path from service to success.</span>
        <a href="#settings">
          Privacy & demo information <ArrowUpRight size={14} />
        </a>
        <DemoNotice />
      </footer>
    </div>
  );
}
export function Login() {
  const { toast, update } = useStore();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("alex.morgan@demo.skilldna.local"),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false),
    [error, setError] = useState("");
  const switchMode = (m: "login" | "signup") => {
    setMode(m);
    setError("");
    setPassword("");
    setConfirm("");
    if (m === "login") setEmail("alex.morgan@demo.skilldna.local");
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === "signup") {
      const err =
        validateName(name) ||
        validateEmail(email) ||
        validatePassword(password) ||
        (password !== confirm ? "Passwords do not match." : null) ||
        createUser(name, email, password);
      if (err) {
        setError(err);
        return;
      }
      update({ profile: { ...initialState.profile, name: name.trim(), email: email.trim().toLowerCase() } });
      enterDemo();
      toast(`Welcome, ${name.trim().split(" ")[0]}. Your demo account is ready.`);
      return;
    }
    const user = findUser(email);
    if (user && user.password === password) {
      if (user.email !== DEMO_ACCOUNT.email)
        update({ profile: { ...initialState.profile, name: user.name, email: user.email } });
      enterDemo();
      toast(`Welcome back, ${user.name.split(" ")[0]}. You're in a local demo session.`);
    } else setError("Incorrect email or password. Try the demo credentials below, or create an account.");
  };
  return (
    <div className="login-page">
      <section className="login-story">
        <Logo />
        <div>
          <span className="eyebrow">FROM SERVICE TO SUCCESS.</span>
          <h1>
            Your experience
            <br />
            is only the
            <br />
            <em>beginning.</em>
          </h1>
          <p>A new direction, built on everything you bring.</p>
          <DNA />
        </div>
        <span className="login-footer">HERITAGE. POTENTIAL. POSSIBILITY.</span>
      </section>
      <section className="login-form">
        <a className="back-link" href="#landing">
          <ArrowLeft size={15} />
          Back to SkillDNA
        </a>
        <div>
          <Tag>{mode === "login" ? "Frontend-only demo" : "Create a demo account"}</Tag>
          <h2>{mode === "login" ? "Welcome to your next chapter." : "Start your next chapter."}</h2>
          <p>
            {mode === "login"
              ? "A space to discover, explore, and move forward."
              : "Accounts are stored only in this browser — no real signup or email is sent."}
          </p>
          <div className="auth-tabs">
            <button
              className={mode === "login" ? "active" : ""}
              onClick={() => switchMode("login")}
            >
              Log in
            </button>
            <button
              className={mode === "signup" ? "active" : ""}
              onClick={() => switchMode("signup")}
            >
              Create account
            </button>
          </div>
          <form onSubmit={submit}>
            {mode === "signup" && (
              <label>
                Full name{" "}
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  required
                />
              </label>
            )}
            <label>
              {mode === "login" ? "Demo email" : "Email"}{" "}
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={mode === "signup" ? "you@example.com" : undefined}
                autoComplete="email"
                required
              />
            </label>
            <label>
              {mode === "login" ? "Demo password" : "Password"}{" "}
              <div className="password-field">
                <input
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "signup" ? "Min. 8 characters, letter + number" : undefined}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                />
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={show ? "Hide password" : "Show password"}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
            {mode === "signup" && (
              <label>
                Confirm password{" "}
                <input
                  type={show ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </label>
            )}
            {mode === "signup" && (
              <p className="caption">
                Min. 8 characters with at least one letter and one number.
              </p>
            )}
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <Button type="submit">
              {mode === "login" ? "Enter demo workspace" : "Create account & enter"}{" "}
              <ArrowRight size={16} />
            </Button>
          </form>
          {mode === "login" && (
            <>
              <div className="or-divider">OR</div>
              <div className="demo-credentials">
                <strong>Demo account</strong>
                <span>{DEMO_ACCOUNT.email}</span>
                <code>{DEMO_ACCOUNT.password}</code>
              </div>
            </>
          )}
          <Button
            variant="ghost"
            className="explore-demo-btn"
            onClick={enterDemo}
          >
            Explore Demo—no login needed <ArrowUpRight size={15} />
          </Button>
          <div className="caption centered">
            <ShieldCheck size={13} /> Local demo session. No real account service.
          </div>
        </div>
        <span className="caption">
          <ShieldCheck size={14} />
          Local demo only — credentials are stored in this browser, never sent anywhere.
        </span>
      </section>
    </div>
  );
}
