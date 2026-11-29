import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Edit3,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { approvedSkills, inferSkills, profileCompletion, skillInfo, type Profile } from "../data";
import { go, useStore } from "../store";
import {
  Button,
  DemoNotice,
  Modal,
  PageHeading,
  Panel,
  Progress,
  SkillGraph,
  Tag,
} from "../components";
import { careers } from "../data";

export function ProfileFields({
  profile,
  setProfile,
  step,
}: {
  profile: Profile;
  setProfile: (p: Profile) => void;
  step: number;
}) {
  const change = (key: keyof Profile, value: string) => setProfile({ ...profile, [key]: value });
  if (step === 0)
    return (
      <div className="form-grid">
        <label>
          Full name{" "}
          <input
            required
            value={profile.name}
            onChange={(e) => change("name", e.target.value)}
            placeholder="Your name"
          />
        </label>
        <label>
          Email address{" "}
          <input
            type="email"
            required
            value={profile.email}
            onChange={(e) => change("email", e.target.value)}
          />
        </label>
        <label className="span-2">
          Professional summary{" "}
          <textarea
            rows={3}
            value={profile.summary}
            onChange={(e) => change("summary", e.target.value)}
            placeholder="A short introduction to your professional experience"
          />
        </label>
        <label>
          Years of experience{" "}
          <input
            type="number"
            min="0"
            max="60"
            required
            value={profile.years}
            onChange={(e) => change("years", e.target.value)}
          />
        </label>
        <label>
          Service category{" "}
          <select value={profile.service} onChange={(e) => change("service", e.target.value)}>
            {[
              "Army",
              "Navy",
              "Air Force",
              "Marine Corps",
              "Coast Guard",
              "Space Force",
              "Reserves",
              "Other service",
              "Prefer not to say",
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="span-2">
          Relevant experience period{" "}
          <input
            value={profile.period}
            onChange={(e) => change("period", e.target.value)}
            placeholder="e.g. 2016–2024"
          />
        </label>
      </div>
    );
  if (step === 1)
    return (
      <>
        <div className="privacy-note">
          <ShieldCheck size={21} />
          <div>
            <strong>Your experience, not sensitive details.</strong>
            <p>
              Only share general, unclassified responsibilities. Do not include operational
              information, deployment details, restricted material, or sensitive personal
              information.
            </p>
          </div>
        </div>
        <label>
          Describe your responsibilities{" "}
          <textarea
            rows={8}
            required
            minLength={20}
            value={profile.experience}
            onChange={(e) => change("experience", e.target.value)}
            placeholder="Think about the people you supported, the resources you coordinated, and the everyday problems you helped solve."
          />
        </label>
        <p className="caption">
          At least 20 characters. Use plain language and only include details you are comfortable
          storing in this browser.
        </p>
      </>
    );
  return (
    <div className="form-grid">
      <fieldset className="span-2">
        <legend>Preferred industries</legend>
        <div className="preference-options">
          {["Business & Operations", "Technology", "Supply Chain", "Education & Training"].map(
            (i) => (
              <label className="option-check" key={i}>
                <input
                  type="checkbox"
                  checked={profile.industries.includes(i)}
                  onChange={() =>
                    setProfile({
                      ...profile,
                      industries: profile.industries.includes(i)
                        ? profile.industries.filter((x) => x !== i)
                        : [...profile.industries, i],
                    })
                  }
                />
                {i}
              </label>
            ),
          )}
        </div>
      </fieldset>
      <label className="span-2">
        Career interests{" "}
        <input
          value={profile.interests}
          onChange={(e) => change("interests", e.target.value)}
          placeholder="What kind of work interests you?"
        />
      </label>
      <label>
        Work preference{" "}
        <select value={profile.work} onChange={(e) => change("work", e.target.value)}>
          <option>Remote</option>
          <option>Hybrid</option>
          <option>On-site</option>
          <option>Open to any</option>
        </select>
      </label>
      <label>
        Preferred location{" "}
        <input value={profile.location} onChange={(e) => change("location", e.target.value)} />
      </label>
      <label className="span-2">
        Your career goals{" "}
        <textarea
          rows={4}
          value={profile.goals}
          onChange={(e) => change("goals", e.target.value)}
          placeholder="What would a meaningful next chapter look like?"
        />
      </label>
    </div>
  );
}
function SkillEditor({
  skills,
  setSkills,
}: {
  skills: string[];
  setSkills: (s: string[]) => void;
}) {
  const [name, setName] = useState("");
  return (
    <>
      <div className="editable-skills">
        {skills.map((skill, i) => (
          <div className="editable-skill" key={i}>
            <input
              aria-label={`Edit ${skill}`}
              value={skill}
              onChange={(e) =>
                setSkills(skills.map((s, index) => (index === i ? e.target.value : s)))
              }
              maxLength={50}
            />
            <button
              className="icon-btn"
              aria-label={`Remove ${skill}`}
              onClick={() => setSkills(skills.filter((_, index) => index !== i))}
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
      <div className="inline-form">
        <input
          aria-label="New skill name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Add a skill that represents your experience"
          maxLength={50}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (name.trim() && !skills.includes(name.trim())) {
                setSkills([...skills, name.trim()]);
                setName("");
              }
            }
          }}
        />
        <Button
          variant="secondary"
          onClick={() => {
            if (name.trim() && !skills.includes(name.trim())) {
              setSkills([...skills, name.trim()]);
              setName("");
            }
          }}
          disabled={!name.trim()}
        >
          <Plus size={16} />
          Add skill
        </Button>
      </div>
      <p className="caption">
        Review these carefully. Only keep skills that reflect your own experience.
      </p>
    </>
  );
}
export function Experience() {
  const { state, update, toast } = useStore();
  const [profile, setProfile] = useState(state.profile),
    [skills, setSkills] = useState(state.skills),
    [step, setStep] = useState(state.experienceStep);
  const steps = [
    "Your background",
    "Your experience",
    "Your strengths",
    "Your direction",
    "Review & save",
  ];
  const save = () => {
    if (!profile.name.trim() || !profile.email.includes("@")) {
      toast("Please enter a name and valid email before saving.");
      setStep(0);
      return;
    }
    const cleanSkills = [...new Set(skills.map((s) => s.trim()).filter(Boolean))];
    update({
      profile,
      skills: cleanSkills,
      experienceStep: step,
      activity: ["You updated your experience and professional profile.", ...state.activity].slice(
        0,
        8,
      ),
    });
    toast("Experience saved. Your profile and skill connections are up to date.");
  };
  return (
    <>
      <PageHeading
        eyebrow="EVERY EXPERIENCE HAS VALUE."
        title="Let’s start with your story."
        description="Help us understand your experience, strengths, and what comes next."
      >
        <Button variant="secondary" onClick={save}>
          <Save size={16} />
          Save progress
        </Button>
      </PageHeading>
      <div className="experience-layout">
        <aside className="step-list">
          {steps.map((s, i) => (
            <button
              className={step === i ? "active" : ""}
              onClick={() => {
                if (i < step) setStep(i);
                else toast("Use Continue to review and validate each step.");
              }}
              key={s}
            >
              <span>{step > i ? <Check size={15} /> : `0${i + 1}`}</span>
              <div>
                <strong>{s}</strong>
                <small>
                  {
                    [
                      "The professional behind the profile",
                      "What you did and how you did it",
                      "Skills you can take forward",
                      "Where you want to go",
                      "Bring your story together",
                    ][i]
                  }
                </small>
              </div>
            </button>
          ))}
          <div className="privacy-small">
            <ShieldCheck size={23} />
            <p>
              Private by design.
              <br />
              This demo saves your information only in this browser.
            </p>
          </div>
        </aside>
        <Panel className="experience-form">
          <div className="form-intro">
            <div className="eyebrow">STEP 0{step + 1} OF 05</div>
            <h2>{steps[step]}</h2>
            <p>
              {
                [
                  "A few details to help make this workspace yours.",
                  "Focus on responsibilities and everyday professional outcomes.",
                  "Make sure these skills feel true to your experience.",
                  "There is no one right path. Start with what interests you.",
                  "A clearer picture of where you have been—and where you want to go.",
                ][step]
              }
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (step < 4) {
                setStep(step + 1);
                update({
                  experienceStep: step + 1,
                  profile,
                  skills: [...new Set(skills.map((s) => s.trim()).filter(Boolean))],
                });
              } else save();
            }}
          >
            {(step === 0 || step === 1 || step === 3) && (
              <ProfileFields profile={profile} setProfile={setProfile} step={step} />
            )}
            {step === 2 && (
              <>
                <SkillEditor skills={skills} setSkills={setSkills} />
                <div className="analysis-box">
                  <Sparkles size={20} />
                  <div>
                    <h3>Need a starting point?</h3>
                    <p>
                      Find suggested skills using keywords in your experience. Review every
                      suggestion before keeping it.
                    </p>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        const suggestions = inferSkills(profile.experience);
                        setSkills([...new Set([...skills, ...suggestions])]);
                        toast(
                          `${suggestions.length} keyword-based suggestions found. Please review them.`,
                        );
                      }}
                    >
                      Analyze my experience
                    </Button>
                  </div>
                </div>
                <DemoNotice short />
              </>
            )}
            {step === 4 && (
              <div className="review-summary">
                <h3>{profile.name}</h3>
                <p>{profile.summary}</p>
                <div className="review-facts">
                  <span>
                    {profile.service} · {profile.years} years
                  </span>
                  <span>{profile.period}</span>
                  <span>
                    {profile.location} · {profile.work}
                  </span>
                </div>
                <h4>Experience</h4>
                <p>{profile.experience}</p>
                <h4>Transferable skills</h4>
                <div className="tag-list">
                  {skills.filter(Boolean).map((s, i) => (
                    <Tag key={i}>{s}</Tag>
                  ))}
                </div>
                <h4>Career direction</h4>
                <p>{profile.industries.join(" · ")}</p>
                <p>{profile.goals}</p>
              </div>
            )}
            <div className="form-footer">
              <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
                <ArrowLeft size={16} />
                Previous
              </Button>
              <span className="caption">Progress is saved when you select Save progress.</span>
              <Button type="submit">
                {step === 4 ? "Save my experience" : "Continue"}
                {step === 4 ? <Check size={16} /> : <ArrowRight size={16} />}
              </Button>
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
export function SkillDNA({ selectedFromRoute }: { selectedFromRoute?: string }) {
  const { state, update, toast } = useStore();
  const skills = approvedSkills(state);
  const [selected, setSelected] = useState(selectedFromRoute || skills[0] || ""),
    [editing, setEditing] = useState(false),
    [draft, setDraft] = useState(state.skills);
  const [mode, setMode] = useState("network");
  const suggestions = inferSkills(state.profile.experience).filter(
    (s) => !skills.includes(s) && !state.rejected.includes(s),
  );
  const info = skillInfo[selected];
  const related = careers.filter((c) => c.skills.includes(selected));
  return (
    <>
      <PageHeading
        eyebrow="YOUR EXPERIENCE HAS A PATTERN."
        title="This is your SkillDNA."
        description="Explore the connections between what you’ve done and what you could do next."
      >
        <Button
          variant="secondary"
          onClick={() => {
            setDraft(state.skills);
            setEditing(true);
          }}
        >
          <Edit3 size={16} />
          Review & edit skills
        </Button>
      </PageHeading>
      <div className="skill-summary-bar">
        <div>
          <strong>{skills.length}</strong>
          <span>transferable skills</span>
        </div>
        <div>
          <strong>{careers.filter((c) => c.skills.some((s) => skills.includes(s))).length}</strong>
          <span>connected career paths</span>
        </div>
        <div>
          <strong>{suggestions.length}</strong>
          <span>suggestions to review</span>
        </div>
        <div className="segmented">
          <button className={mode === "network" ? "active" : ""} onClick={() => setMode("network")}>
            Network
          </button>
          <button className={mode === "list" ? "active" : ""} onClick={() => setMode("list")}>
            2D list
          </button>
        </div>
      </div>
      <div className="skilldna-layout">
        <Panel
          className="large-graph"
          title="Your strengths, connected."
          subtitle="Select a skill to discover its civilian relevance."
        >
          {mode === "network" ? (
            <SkillGraph skills={skills} selected={selected} onSelect={setSelected} />
          ) : (
            <div className="skill-list-view">
              {skills.map((s) => (
                <button
                  className={selected === s ? "active" : ""}
                  key={s}
                  onClick={() => setSelected(s)}
                >
                  <span className="legend-dot" />
                  {s}
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
          )}
          <div className="graph-footer">
            <span>
              <i className="legend-dot" />
              Reviewed skills
            </span>
            <span>
              <i className="legend-dot copper-dot" />
              Civilian connections
            </span>
          </div>
        </Panel>
        <Panel
          title={selected || "Your next strength starts here."}
          subtitle="TRANSFERABLE SKILL"
          className="skill-detail"
        >
          <Tag>
            <CheckCircle2 size={12} />
            In your profile
          </Tag>
          <p>
            {info?.description ||
              "A skill you have identified through your professional experience."}
          </p>
          <h3>How it may have developed</h3>
          <p>
            {info?.origin ||
              "Reflect on a responsibility or situation that helped you develop this skill. Keep the description general and unclassified."}
          </p>
          <h3>Where it can take you</h3>
          <p>
            {info?.application ||
              "Consider how this skill could help solve problems in a civilian workplace."}
          </p>
          <div className="tag-list">
            {related.slice(0, 3).map((c) => (
              <a href={`#careers/${c.id}`} key={c.id}>
                <Tag>
                  {c.title}
                  <ArrowRight size={12} />
                </Tag>
              </a>
            ))}
          </div>
          <h3>Keep developing</h3>
          <p>
            Document a real example of using this skill. Describe the situation, your contribution,
            and what you learned—without sharing sensitive details.
          </p>
          <a className="text-link" href="#roadmap">
            Explore your learning roadmap <ArrowRight size={15} />
          </a>
        </Panel>
      </div>
      {suggestions.length > 0 && (
        <Panel
          title="A few strengths worth reviewing."
          subtitle="Keyword-based suggestions from your experience. You decide what belongs."
        >
          <div className="suggestion-grid">
            {suggestions.map((s) => (
              <div className="suggestion" key={s}>
                <Sparkles size={19} />
                <div>
                  <h3>{s}</h3>
                  <p>{skillInfo[s]?.description}</p>
                </div>
                <button
                  className="icon-btn"
                  aria-label={`Approve ${s}`}
                  onClick={() => {
                    update({ skills: [...state.skills, s] });
                    toast(`${s} added to your SkillDNA.`);
                  }}
                >
                  <Check size={18} />
                </button>
                <button
                  className="icon-btn"
                  aria-label={`Reject ${s}`}
                  onClick={() => update({ rejected: [...state.rejected, s] })}
                >
                  <X size={17} />
                </button>
              </div>
            ))}
          </div>
        </Panel>
      )}
      <DemoNotice />
      {editing && (
        <Modal title="Make these strengths your own." onClose={() => setEditing(false)} wide>
          <SkillEditor skills={draft} setSkills={setDraft} />
          <p className="caption">
            Skills gained through completed learning appear automatically. Undo a learning activity
            to remove its associated skill.
          </p>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                const clean = [...new Set(draft.map((s) => s.trim()).filter(Boolean))];
                update({ skills: clean });
                if (!clean.includes(selected)) setSelected(clean[0] || "");
                setEditing(false);
                toast("Your skills are updated across the workspace.");
              }}
            >
              Save skills <Check size={16} />
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function ProfilePage() {
  const { state, update, toast } = useStore();
  const [editing, setEditing] = useState(false),
    [profile, setProfile] = useState(state.profile);
  return (
    <>
      <PageHeading
        eyebrow="THE PROFESSIONAL BEHIND THE EXPERIENCE."
        title="Your profile."
        description="A snapshot of your journey so far, and the direction you’re heading."
      >
        <Button
          variant="secondary"
          onClick={() => {
            setProfile(state.profile);
            setEditing(true);
          }}
        >
          <Edit3 size={16} />
          Edit profile
        </Button>
      </PageHeading>
      <div className="detail-layout">
        <div className="stack">
          <Panel>
            <div className="profile-identity">
              <span className="avatar large">
                {state.profile.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <div>
                <h2>{state.profile.name}</h2>
                <p>{state.profile.email}</p>
                <Tag>Fictional demo profile</Tag>
              </div>
            </div>
            <h3 className="section-label">Professional summary</h3>
            <p className="body-copy">{state.profile.summary}</p>
            <div className="profile-facts">
              <div>
                <small>EXPERIENCE</small>
                <strong>
                  {state.profile.years} years · {state.profile.service}
                </strong>
              </div>
              <div>
                <small>LOCATION</small>
                <strong>{state.profile.location}</strong>
              </div>
              <div>
                <small>WORK PREFERENCE</small>
                <strong>{state.profile.work}</strong>
              </div>
            </div>
          </Panel>
          <Panel
            title="Experience overview"
            action={
              <a href="#experience" className="text-link">
                Review experience <ArrowRight size={15} />
              </a>
            }
          >
            <p className="body-copy">{state.profile.experience}</p>
          </Panel>
          <Panel title="The strengths you bring">
            <div className="tag-list">
              {approvedSkills(state).map((s) => (
                <a href={`#skilldna/${encodeURIComponent(s)}`} key={s}>
                  <Tag>{s}</Tag>
                </a>
              ))}
            </div>
          </Panel>
        </div>
        <div className="stack">
          <Panel title="Your profile, coming together">
            <div className="comparison-match">
              {profileCompletion(state.profile)}
              <small>% complete</small>
            </div>
            <Progress value={profileCompletion(state.profile)} />
            <p className="body-copy">
              A more complete profile helps you see your experience in a new light.
            </p>
            <Button onClick={() => go("experience")}>
              Review your experience <ArrowRight size={16} />
            </Button>
          </Panel>
          <Panel title="Where you want to go">
            <h3 className="section-label">Preferred industries</h3>
            <div className="tag-list">
              {state.profile.industries.map((i) => (
                <Tag key={i}>{i}</Tag>
              ))}
            </div>
            <h3 className="section-label">Career interests</h3>
            <p className="body-copy">{state.profile.interests}</p>
            <h3 className="section-label">Your goal</h3>
            <p className="body-copy">{state.profile.goals}</p>
          </Panel>
        </div>
      </div>
      {editing && (
        <Modal title="Edit your professional profile" onClose={() => setEditing(false)} wide>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              update({ profile });
              setEditing(false);
              toast("Profile saved. Your workspace is up to date.");
            }}
          >
            <ProfileFields profile={profile} setProfile={setProfile} step={0} />
            <h3 className="section-label">Career preferences</h3>
            <ProfileFields profile={profile} setProfile={setProfile} step={3} />
            <div className="modal-actions">
              <Button variant="secondary" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Save profile <Check size={15} />
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
