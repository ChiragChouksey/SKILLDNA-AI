import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Flag,
  Plus,
  Target,
} from "lucide-react";
import { approvedSkills, careers, matchFor, roadmapFor } from "../data";
import { go, useStore } from "../store";
import { Button, DemoNotice, Empty, PageHeading, Panel, Progress, Tag } from "../components";

export function Gaps() {
  const { state, update, toast } = useStore();
  const career = careers.find((c) => c.id === state.target) || careers[0],
    skills = approvedSkills(state);
  const existing = career.skills.filter((s) => skills.includes(s)),
    missing = career.skills.filter((s) => !skills.includes(s));
  return (
    <>
      <PageHeading
        eyebrow="A CLEARER PICTURE. A MORE CONFIDENT NEXT STEP."
        title="Turn skill gaps into a plan."
        description="See what you already bring, then focus on the skills that move you forward."
      />
      <div className="target-selector">
        <span className="target-icon">
          <Target size={23} />
        </span>
        <div>
          <span className="mini-label">YOUR TARGET CAREER</span>
          <select
            aria-label="Select target career"
            value={career.id}
            onChange={(e) => {
              update({ target: e.target.value });
              toast("Target career updated across your workspace.");
            }}
          >
            {careers.map((c) => (
              <option value={c.id} key={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
        <a className="text-link" href={`#careers/${career.id}`}>
          Explore this career <ArrowUpRight size={15} />
        </a>
      </div>
      <div className="gaps-summary">
        <Panel title="Your starting point">
          <div className="readiness-content">
            <div
              className="readiness-ring"
              style={{ "--percent": `${matchFor(career, skills)}%` } as React.CSSProperties}
            >
              <span>
                <strong>{matchFor(career, skills)}%</strong>
                <small>skill readiness</small>
              </span>
            </div>
            <div>
              <h2>You’re not starting from zero.</h2>
              <p>
                You already bring {existing.length} of the {career.skills.length} skills in this
                illustrative career profile.
              </p>
              <div className="tag-list">
                <Tag>
                  <Check size={13} />
                  {existing.length} existing strengths
                </Tag>
                <Tag tone="warm">{missing.length} development areas</Tag>
              </div>
            </div>
          </div>
        </Panel>
        <div className="insight-card">
          <Flag size={27} strokeWidth={1.4} />
          <h3>Focus beats overwhelm.</h3>
          <p>
            Choose one learning priority. Small, consistent steps make the next chapter feel
            possible.
          </p>
          <Button variant="secondary" onClick={() => go("roadmap")}>
            View your roadmap <ArrowRight size={15} />
          </Button>
        </div>
      </div>
      <div className="two-columns">
        <Panel
          title="Strengths already in your corner"
          subtitle="Reviewed skills and completed learning."
        >
          <div className="skill-rows">
            {existing.map((s) => (
              <div key={s}>
                <CheckCircle2 size={20} className="success" />
                <span>
                  <strong>{s}</strong>
                  <small>
                    {state.skills.includes(s)
                      ? "In your reviewed skill profile"
                      : "Developed through your demo roadmap"}
                  </small>
                </span>
                <Tag>Ready to demonstrate</Tag>
              </div>
            ))}
          </div>
          {!existing.length && (
            <Empty
              title="Your experience is a starting point."
              description="Review your skills to identify strengths you already bring."
            />
          )}
        </Panel>
        <Panel
          title="Your opportunities to grow"
          subtitle="Illustrative requirements, not a hiring checklist."
        >
          <div className="gap-items">
            {missing.map((s, i) => (
              <div className="gap-item" key={s}>
                <div>
                  <span className="skill-number">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{s}</h3>
                  <Tag tone={i < 2 ? "warm" : ""}>{i < 2 ? "High priority" : "Build next"}</Tag>
                </div>
                <p>
                  {roadmapFor(career).find((t) => t.skill === s)?.why ||
                    "Build a practical example that demonstrates this skill."}
                </p>
                <div className="gap-actions">
                  <button
                    className="text-link"
                    onClick={() => {
                      update({ skills: [...state.skills, s] });
                      toast(`${s} marked as a skill you already possess.`);
                    }}
                  >
                    <Plus size={14} />I have this skill
                  </button>
                  <button
                    className="text-link"
                    onClick={() =>
                      update({
                        inProgress: state.inProgress.includes(s)
                          ? state.inProgress.filter((x) => x !== s)
                          : [...state.inProgress, s],
                      })
                    }
                  >
                    {state.inProgress.includes(s) ? <Check size={14} /> : <Clock3 size={14} />}
                    {state.inProgress.includes(s) ? "In progress" : "Start developing"}
                  </button>
                  <a href="#roadmap" className="text-link">
                    Learn <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
            ))}
          </div>
          {!missing.length && (
            <Empty
              title="A strong foundation."
              description="You have all listed skills in your demo profile. Keep practicing how to demonstrate them."
            />
          )}
        </Panel>
      </div>
      <DemoNotice />
    </>
  );
}
export function Roadmap() {
  const { state, update, toast } = useStore();
  const [filter, setFilter] = useState("all"),
    [expanded, setExpanded] = useState<string | null>(null);
  const career = careers.find((c) => c.id === state.target) || careers[0],
    tasks = roadmapFor(career);
  const done = tasks.filter((t) => state.completed.includes(t.id)).length,
    progress = Math.round((done / tasks.length) * 100);
  const toggle = (id: string) => {
    const complete = !state.completed.includes(id);
    update({
      completed: complete ? [...state.completed, id] : state.completed.filter((x) => x !== id),
      activity: [
        `You ${complete ? "completed" : "reopened"} “${tasks.find((t) => t.id === id)?.title}”.`,
        ...state.activity,
      ].slice(0, 8),
    });
    toast(
      complete
        ? "Milestone complete. Your skill readiness has been updated."
        : "Milestone reopened. Your progress has been updated.",
    );
  };
  return (
    <>
      <PageHeading
        eyebrow="PROGRESS, ONE PURPOSEFUL STEP AT A TIME."
        title="Your next chapter has a roadmap."
        description="Practical learning activities shaped around the career you’re working toward."
      />
      <section className="roadmap-banner">
        <div>
          <Tag>
            <Flag size={12} />
            YOUR DIRECTION
          </Tag>
          <h2>{career.title}</h2>
          <p>A practical path, not a race. Move at a pace that works for you.</p>
          <a className="text-link" href="#gaps">
            Review your skill gaps <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="roadmap-progress">
          <div>
            <strong>
              {progress}
              <span>%</span>
            </strong>
            <p>
              {done} of {tasks.length} milestones complete
            </p>
          </div>
          <Progress value={progress} />
          <span>Every step builds on what you already know.</span>
        </div>
      </section>
      <div className="page-tabs">
        <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>
          All milestones <span>{tasks.length}</span>
        </button>
        <button
          className={filter === "pending" ? "active" : ""}
          onClick={() => setFilter("pending")}
        >
          To do <span>{tasks.length - done}</span>
        </button>
        <button
          className={filter === "complete" ? "active" : ""}
          onClick={() => setFilter("complete")}
        >
          Completed <span>{done}</span>
        </button>
      </div>
      <div className="roadmap-timeline">
        {[
          "Immediate priorities",
          "Short-term learning",
          "Medium-term development",
          "Long-term career preparation",
        ].map((phase, i) => {
          const group = tasks.filter(
            (t) =>
              t.phase === phase &&
              (filter === "all" ||
                (filter === "complete"
                  ? state.completed.includes(t.id)
                  : !state.completed.includes(t.id))),
          );
          if (!group.length) return null;
          return (
            <section className="roadmap-phase" key={phase}>
              <div className="phase-heading">
                <span>0{i + 1}</span>
                <div>
                  <h2>{phase}</h2>
                  <p>
                    {
                      [
                        "Start with one practical step.",
                        "Build a little momentum.",
                        "Go deeper in your chosen direction.",
                        "Get ready to show what you bring.",
                      ][i]
                    }
                  </p>
                </div>
              </div>
              <div className="phase-tasks">
                {group.map((t) => {
                  const complete = state.completed.includes(t.id);
                  return (
                    <article className={`roadmap-task ${complete ? "complete" : ""}`} key={t.id}>
                      <div className="roadmap-task-top">
                        <button
                          className={`task-checkbox ${complete ? "is-checked" : ""}`}
                          aria-label={`${complete ? "Undo completion of" : "Complete"} ${t.title}`}
                          onClick={() => toggle(t.id)}
                        >
                          {complete && <Check size={16} />}
                        </button>
                        <button
                          className="task-expand"
                          onClick={() => setExpanded(expanded === t.id ? null : t.id)}
                          aria-expanded={expanded === t.id}
                        >
                          <div>
                            <Tag tone={t.priority === "High" ? "warm" : ""}>
                              {t.priority} priority
                            </Tag>
                            <h3>{t.title}</h3>
                            <p>{t.activity}</p>
                          </div>
                          <span className="task-duration">
                            <Clock3 size={14} />
                            {t.duration}
                          </span>
                          <ChevronDown size={18} className={expanded === t.id ? "rotated" : ""} />
                        </button>
                      </div>
                      {expanded === t.id && (
                        <div className="task-detail">
                          <h4>Why it matters</h4>
                          <p>{t.why}</p>
                          <h4>Your learning objective</h4>
                          <p>{t.objective}</p>
                          <label>
                            Personal notes{" "}
                            <textarea
                              rows={3}
                              placeholder="Keep your reflections, next steps, and ideas here..."
                              value={state.notes[t.id] || ""}
                              onChange={(e) =>
                                update({ notes: { ...state.notes, [t.id]: e.target.value } })
                              }
                            />
                          </label>
                          <div className="task-detail-foot">
                            <span className="caption">
                              Notes save automatically. Suggested activity, not an integrated
                              course.
                            </span>
                            <Button
                              variant={complete ? "secondary" : "primary"}
                              onClick={() => toggle(t.id)}
                            >
                              {complete ? "Undo completion" : "Mark complete"}
                              <Check size={15} />
                            </Button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      {((filter === "complete" && done === 0) ||
        (filter === "pending" && done === tasks.length)) && (
        <Empty
          title={
            done === tasks.length ? "Look how far you’ve come." : "Your first milestone is ahead."
          }
          description="Use the All milestones tab to explore your learning activities."
        />
      )}
      <DemoNotice />
    </>
  );
}
