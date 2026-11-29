import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  HeartHandshake,
  MessagesSquare,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { approvedSkills, careers, familyResources, roadmapFor } from "../data";
import { go, useStore } from "../store";
import { Button, PageHeading, Panel, Progress, Tag } from "../components";

const resourceIcons: Record<string, typeof BookOpen> = {
  timeline: BookOpen,
  conversation: MessagesSquare,
  support: HeartHandshake,
  benefits: ShieldCheck,
};

export default function Family() {
  const { state, update, toast } = useStore();
  const [expanded, setExpanded] = useState<string | null>(null);
  const career = careers.find((c) => c.id === state.target) || careers[0];
  const tasks = roadmapFor(career);
  const done = tasks.filter((t) => state.completed.includes(t.id)).length;
  const progress = Math.round((done / tasks.length) * 100);
  const skills = approvedSkills(state);
  const nextTask = tasks.find((t) => !state.completed.includes(t.id));
  return (
    <>
      <PageHeading
        eyebrow="A NEW CHAPTER IS EASIER WITH YOUR PEOPLE."
        title="You don’t transition alone."
        description="Resources for the family and friends around you—and a progress window you control completely."
      />
      <div className="two-columns">
        <Panel
          title="Share your progress—on your terms"
          subtitle="You decide what your family sees. Nothing leaves this browser."
        >
          <div className="settings-row">
            <div>
              <h3>Family progress sharing</h3>
              <p>
                When enabled, a read-only summary of your transition progress is visible below—like
                a window your family could look through. It is never transmitted or posted
                anywhere.
              </p>
            </div>
            <button
              className={`toggle ${state.shareProgress ? "on" : ""}`}
              role="switch"
              aria-checked={state.shareProgress}
              aria-label="Family progress sharing"
              onClick={() => {
                update({ shareProgress: !state.shareProgress });
                toast(
                  state.shareProgress
                    ? "Progress sharing turned off."
                    : "Progress sharing turned on for this demo.",
                );
              }}
            >
              <span />
            </button>
          </div>
          {state.shareProgress ? (
            <div className="share-preview">
              <div className="share-preview-head">
                <Users size={18} />
                <div>
                  <strong>{state.profile.name.split(" ")[0]}'s transition snapshot</strong>
                  <small>Read-only · updated as they work</small>
                </div>
                <Tag tone="warm">Shared by veteran</Tag>
              </div>
              <div className="share-preview-grid">
                <div>
                  <small>Current direction</small>
                  <strong>{career.title}</strong>
                </div>
                <div>
                  <small>Roadmap progress</small>
                  <strong>
                    {progress}
                    <span>%</span>
                  </strong>
                </div>
                <div>
                  <small>Milestones complete</small>
                  <strong>
                    {done} of {tasks.length}
                  </strong>
                </div>
                <div>
                  <small>Skills identified</small>
                  <strong>{skills.length}</strong>
                </div>
              </div>
              <Progress value={progress} />
              <p className="caption">
                Next up: {nextTask ? nextTask.title : "Every milestone is complete—well done."}
              </p>
              <p className="caption">
                Only high-level progress is shared—never experience details, skills lists, resume
                content, or personal information.
              </p>
            </div>
          ) : (
            <div className="share-preview off">
              <ShieldCheck size={22} />
              <div>
                <strong>Your progress is private.</strong>
                <p>
                  Turn on sharing above to preview exactly what a family member would see. You can
                  turn it off at any time—no data is stored elsewhere.
                </p>
              </div>
            </div>
          )}
        </Panel>
        <Panel
          title="For the people in your corner"
          subtitle="What families tell us helps most during a transition."
        >
          <div className="family-points">
            {[
              {
                title: "Ask before advising",
                text: "A listening ear often helps more than a solution. Ask what kind of support they want today.",
              },
              {
                title: "Respect their timeline",
                text: "Career transitions are rarely linear. Progress includes skill-building, not just applications.",
              },
              {
                title: "Celebrate the effort",
                text: "Updating a resume, practicing an introduction, or finishing a learning milestone all count.",
              },
            ].map((p, i) => (
              <div key={p.title}>
                <span>0{i + 1}</span>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </div>
            ))}
          </div>
          <a className="text-link" href="#roadmap">
            See the milestones they’d be tracking <ArrowUpRight size={15} />
          </a>
        </Panel>
      </div>
      <Panel
        title="Transition resources for families"
        subtitle="Illustrative guides—adapt them to your own situation."
      >
        <div className="family-grid">
          {familyResources.map((r) => {
            const Icon = resourceIcons[r.id] || BookOpen;
            const open = expanded === r.id;
            return (
              <article className="family-card" key={r.id}>
                <div className="family-card-top">
                  <span className="stat-icon">
                    <Icon size={18} />
                  </span>
                  <Tag>{r.category}</Tag>
                </div>
                <h3>{r.title}</h3>
                <p>{r.description}</p>
                <button
                  className="text-link"
                  aria-expanded={open}
                  onClick={() => setExpanded(open ? null : r.id)}
                >
                  {open ? "Hide details" : "View resource"}
                  <ChevronDown size={15} className={open ? "rotated" : ""} />
                </button>
                {open && (
                  <ul className="family-list">
                    {r.items.map((item) => (
                      <li key={item}>
                        <Check size={14} />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </Panel>
      <div className="family-cta">
        <div>
          <Target size={24} strokeWidth={1.4} />
          <div>
            <h3>Every milestone you complete is a step your family can see.</h3>
            <p>Keep the roadmap moving—progress shared or private, it’s yours.</p>
          </div>
        </div>
        <Button onClick={() => go("roadmap")}>
          Continue the roadmap <ArrowRight size={16} />
        </Button>
      </div>
    </>
  );
}
