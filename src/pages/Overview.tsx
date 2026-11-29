import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Dna,
  FileText,
  Flag,
  Layers3,
  Sparkles,
  Target,
} from "lucide-react";
import {
  ArrowLink,
  Button,
  DNA,
  PageHeading,
  Panel,
  Progress,
  SkillGraph,
  StatCard,
} from "../components";
import { approvedSkills, careers, matchFor, profileCompletion, roadmapFor } from "../data";
import { go, useStore } from "../store";

export default function Overview() {
  const { state, update, toast } = useStore();
  const skills = approvedSkills(state);
  const target = careers.find((c) => c.id === state.target) || careers[0];
  const tasks = roadmapFor(target);
  const done = tasks.filter((t) => state.completed.includes(t.id)).length;
  const progress = Math.round((done / tasks.length) * 100);
  const recommendations = [...careers]
    .sort((a, b) => matchFor(b, skills) - matchFor(a, skills))
    .slice(0, 3);
  const resumeReadiness = Math.round(
    ([
      state.profile.name,
      state.resume.summary,
      state.resume.experiences.length,
      skills.length,
      state.resume.education,
      state.resume.certifications,
    ].filter(Boolean).length /
      6) *
      100,
  );
  return (
    <>
      <PageHeading
        eyebrow="A NEW CHAPTER. THE SAME POTENTIAL."
        title={`Good morning, ${state.profile.name.split(" ")[0]}.`}
        description="Your experience matters. Let’s put it to work for your next chapter."
      >
        <span className="workspace-label">
          <span className="tiny-dot" />
          Your transition workspace
        </span>
      </PageHeading>
      <section className="overview-hero">
        <div className="hero-copy">
          <div className="hero-eyebrow">
            <span /> BUILT THROUGH SERVICE. READY FOR WHAT’S NEXT.
          </div>
          <h2>
            Your next mission starts
            <br />
            with what makes you, <em>you.</em>
          </h2>
          <p>
            Discover the strengths behind your service.
            <br className="desktop-break" /> Find the civilian career where they belong.
          </p>
          <Button onClick={() => go("skilldna")}>
            Explore your SkillDNA <ArrowUpRight size={17} />
          </Button>
        </div>
        <DNA />
        <div className="hero-caption">
          <span className="tiny-dot" />
          EXPERIENCE. TRANSLATED INTO POSSIBILITY.
        </div>
      </section>
      <div className="stats-grid">
        <StatCard
          icon={Dna}
          title="Transferable skills"
          value={skills.length.toString().padStart(2, "0")}
          detail="Built on your experience"
          href="skilldna"
        />
        <StatCard
          icon={Compass}
          title="Career paths to explore"
          value={careers
            .filter((c) => matchFor(c, skills) >= 50)
            .length.toString()
            .padStart(2, "0")}
          detail="Matched to your strengths"
          href="careers"
        />
        <StatCard
          icon={BookOpen}
          title="Learning roadmap"
          value={
            <>
              {progress}
              <small>%</small>
            </>
          }
          detail={`${done} of ${tasks.length} milestones complete`}
          href="roadmap"
          copper
        />
        <StatCard
          icon={FileText}
          title="Resume readiness"
          value={
            <>
              {resumeReadiness}
              <small>%</small>
            </>
          }
          detail="Keep telling your story"
          href="resume"
        />
      </div>
      <div className="overview-middle">
        <Panel
          title="Your experience. Connected."
          subtitle="A clearer picture of the strengths you bring."
          action={<ArrowLink href="skilldna">Explore SkillDNA</ArrowLink>}
          className="graph-panel"
        >
          <SkillGraph
            skills={skills}
            onSelect={(skill) => go(`skilldna/${encodeURIComponent(skill)}`)}
            compact
          />
          <div className="graph-footer">
            <span>
              <i className="legend-dot" />
              Transferable skills
            </span>
            <span>
              <i className="legend-dot copper-dot" />
              Career connections
            </span>
            <span className="graph-hint">
              Select a skill to explore <ArrowUpRight size={13} />
            </span>
          </div>
        </Panel>
        <Panel
          title="Where your skills could take you"
          subtitle="Your strongest illustrative career connections."
          action={<ArrowLink href="careers">View all</ArrowLink>}
          className="recommended-panel"
        >
          <div className="recommended-list">
            {recommendations.map((career, i) => (
              <a className="recommended-career" href={`#careers/${career.id}`} key={career.id}>
                <span className={`career-icon icon-${i}`}>
                  {i === 0 ? (
                    <Layers3 size={21} />
                  ) : i === 1 ? (
                    <Target size={21} />
                  ) : (
                    <Compass size={21} />
                  )}
                </span>
                <div>
                  <h3>{career.title}</h3>
                  <p>{career.industry}</p>
                  <span className="career-mini-skills">
                    {career.skills
                      .filter((s) => skills.includes(s))
                      .slice(0, 2)
                      .join(" · ")}
                  </span>
                </div>
                <div className="match-mini">
                  <strong>
                    {matchFor(career, skills)}
                    <span>%</span>
                  </strong>
                  <span>skill match</span>
                  <ChevronRight size={16} />
                </div>
              </a>
            ))}
          </div>
          <div className="gentle-note">
            <Sparkles size={14} />
            <span>Your experience opens more doors than you think.</span>
          </div>
        </Panel>
      </div>
      <div className="overview-bottom">
        <Panel
          title="Small steps. Meaningful progress."
          subtitle={`Your next steps toward ${target.title}.`}
          action={<ArrowLink href="roadmap">Your roadmap</ArrowLink>}
        >
          {tasks.slice(0, 3).map((t, i) => (
            <div className="next-step" key={t.id}>
              <button
                aria-label={`${state.completed.includes(t.id) ? "Undo" : "Complete"} ${t.title}`}
                className={`task-checkbox ${state.completed.includes(t.id) ? "is-checked" : ""}`}
                onClick={() => {
                  update((s) => ({
                    completed: s.completed.includes(t.id)
                      ? s.completed.filter((id) => id !== t.id)
                      : [...s.completed, t.id],
                  }));
                  toast("Learning progress updated.");
                }}
              >
                {state.completed.includes(t.id) ? <Check size={13} /> : <span>{i + 1}</span>}
              </button>
              <a href="#roadmap">
                <h3>{t.title}</h3>
                <p>
                  {t.duration} <span>·</span> {t.phase}
                </p>
              </a>
              <ArrowUpRight size={15} className="muted" />
            </div>
          ))}
        </Panel>
        <section className="profile-nudge">
          <span className="nudge-icon">
            <Flag size={21} />
          </span>
          <div className="eyebrow">YOUR STORY IS YOUR STARTING POINT</div>
          <h2>
            Make your experience
            <br />
            work for you.
          </h2>
          <p>A little more context helps build a clearer picture of where you want to go.</p>
          <div className="completion-label">
            <span>Profile completion</span>
            <strong>{profileCompletion(state.profile)}%</strong>
          </div>
          <Progress value={profileCompletion(state.profile)} />
          <a href="#experience" className="text-link">
            Review your experience <ArrowRight size={15} />
          </a>
        </section>
      </div>
      <div className="activity-strip">
        <span className="activity-icon">
          <Check size={13} />
        </span>
        <span>{state.activity[0]}</span>
        <a href="#profile">
          View your profile <ArrowUpRight size={13} />
        </a>
      </div>
      <div className="page-footnote">
        <span>YOUR SERVICE IS THE FOUNDATION. YOUR FUTURE IS YOURS.</span>
        <span>
          Illustrative demo workspace <span className="tiny-dot" /> Built with purpose.
        </span>
      </div>
    </>
  );
}
