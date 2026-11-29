import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Compass,
  GitCompareArrows,
  Layers3,
  Search,
  Target,
  X,
} from "lucide-react";
import { approvedSkills, careers, learning, matchFor, roadmapFor, type Career } from "../data";
import { useStore, go } from "../store";
import { Button, DemoNotice, Empty, PageHeading, Panel, Progress, Tag } from "../components";

export function useCareerActions() {
  const { state, update, toast } = useStore();
  return {
    save: (id: string) => {
      update((s) => ({
        savedCareers: s.savedCareers.includes(id)
          ? s.savedCareers.filter((x) => x !== id)
          : [...s.savedCareers, id],
      }));
      toast(
        state.savedCareers.includes(id)
          ? "Career removed from saved."
          : "Career saved to your collection.",
      );
    },
    compare: (id: string) => {
      if (state.compare.includes(id))
        update((s) => ({ compare: s.compare.filter((x) => x !== id) }));
      else if (state.compare.length >= 3)
        toast("You can compare up to three careers. Remove one to add another.");
      else {
        update((s) => ({ compare: [...s.compare, id] }));
        toast("Added to career comparison.");
      }
    },
    target: (id: string) => {
      update({
        target: id,
        activity: [
          `You set ${careers.find((c) => c.id === id)?.title} as your target career.`,
          ...state.activity,
        ].slice(0, 8),
      });
      toast("Target career updated. Your gaps and roadmap are now aligned.");
    },
  };
}
export function CareerCard({ career }: { career: Career }) {
  const { state } = useStore();
  const actions = useCareerActions();
  const skills = approvedSkills(state);
  const matching = career.skills.filter((s) => skills.includes(s)),
    missing = career.skills.filter((s) => !skills.includes(s));
  return (
    <article className="career-card">
      <div className="career-card-top">
        <span className="career-icon">
          <Layers3 size={23} />
        </span>
        <button
          className={`icon-btn ${state.savedCareers.includes(career.id) ? "is-saved" : ""}`}
          aria-label={`${state.savedCareers.includes(career.id) ? "Unsave" : "Save"} ${career.title}`}
          onClick={() => actions.save(career.id)}
        >
          <Bookmark
            size={18}
            fill={state.savedCareers.includes(career.id) ? "currentColor" : "none"}
          />
        </button>
      </div>
      <a href={`#careers/${career.id}`} className="career-main-link">
        <span className="eyebrow">{career.industry}</span>
        <h2>{career.title}</h2>
        <p>{career.description}</p>
        <div className="career-match">
          <span>
            <strong>{matchFor(career, skills)}%</strong> skill alignment
          </span>
          <Tag>{career.category}</Tag>
        </div>
        <Progress value={matchFor(career, skills)} />
        <div className="career-skills">
          <span className="mini-label">STRENGTHS YOU BRING</span>
          <div className="tag-list">
            {matching.slice(0, 3).map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
            {!matching.length && <span className="muted">Start by reviewing your skills.</span>}
          </div>
          <span className="mini-label">ROOM TO GROW</span>
          <p>{missing.length ? missing.join(" · ") : "All listed skills are in your profile."}</p>
        </div>
      </a>
      <div className="career-card-footer">
        <button className="text-link" onClick={() => actions.compare(career.id)}>
          <GitCompareArrows size={15} />
          {state.compare.includes(career.id) ? "Added to compare" : "Compare"}
        </button>
        <a href={`#careers/${career.id}`} className="text-link">
          View career <ArrowUpRight size={15} />
        </a>
      </div>
    </article>
  );
}
export function CareerList() {
  const { state } = useStore();
  const [query, setQuery] = useState(""),
    [industry, setIndustry] = useState("All industries"),
    [category, setCategory] = useState("All categories"),
    [sort, setSort] = useState("match"),
    [saved, setSaved] = useState(false);
  const skills = approvedSkills(state);
  const filtered = careers
    .filter(
      (c) =>
        `${c.title} ${c.industry} ${c.skills.join(" ")}`
          .toLowerCase()
          .includes(query.toLowerCase()) &&
        (industry === "All industries" || c.industry === industry) &&
        (category === "All categories" || c.category === category) &&
        (!saved || state.savedCareers.includes(c.id)),
    )
    .sort((a, b) =>
      sort === "match" ? matchFor(b, skills) - matchFor(a, skills) : a.title.localeCompare(b.title),
    );
  return (
    <>
      <PageHeading
        eyebrow="POSSIBILITY, MEET EXPERIENCE."
        title="Find your next direction."
        description="Explore civilian careers that connect with the strengths you already bring."
      >
        <Button variant="secondary" onClick={() => go("compare")}>
          <GitCompareArrows size={16} /> Compare ({state.compare.length}/3)
        </Button>
      </PageHeading>
      <div className="page-tabs">
        <button className={!saved ? "active" : ""} onClick={() => setSaved(false)}>
          Explore careers <span>{careers.length}</span>
        </button>
        <button className={saved ? "active" : ""} onClick={() => setSaved(true)}>
          Saved careers <span>{state.savedCareers.length}</span>
        </button>
      </div>
      <div className="filter-bar">
        <label className="search-field">
          <Search size={17} />
          <input
            aria-label="Search careers"
            placeholder="Search a career, industry, or skill..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter careers by industry"
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
        >
          <option>All industries</option>
          {[...new Set(careers.map((c) => c.industry))].map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
        <select
          aria-label="Filter careers by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>All categories</option>
          {[...new Set(careers.map((c) => c.category))].map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
        <select aria-label="Sort careers" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="match">Best alignment</option>
          <option value="name">Career name</option>
        </select>
      </div>
      <div className="results-label">
        <span>{filtered.length} paths to explore</span>
        <button
          className="text-link"
          onClick={() => {
            setQuery("");
            setIndustry("All industries");
            setCategory("All categories");
            setSort("match");
            setSaved(false);
          }}
        >
          Reset filters
        </button>
      </div>
      <div className="career-grid">
        {filtered.map((c) => (
          <CareerCard career={c} key={c.id} />
        ))}
      </div>
      {!filtered.length && (
        <Empty
          title="A different direction?"
          description="Try clearing your filters or save a career to see it here."
        />
      )}
      <DemoNotice />
    </>
  );
}
export function CareerDetail({ id }: { id: string }) {
  const { state } = useStore();
  const actions = useCareerActions();
  const career = careers.find((c) => c.id === id);
  if (!career)
    return (
      <Empty
        title="Career not found"
        description="Use Career Match in the sidebar to explore available demo careers."
      />
    );
  const skills = approvedSkills(state),
    matching = career.skills.filter((s) => skills.includes(s)),
    missing = career.skills.filter((s) => !skills.includes(s));
  return (
    <>
      <a className="back-link" href="#careers">
        <ArrowLeft size={15} /> All career paths
      </a>
      <PageHeading
        eyebrow={career.industry.toUpperCase()}
        title={career.title}
        description={career.description}
      >
        <Button variant="secondary" onClick={() => actions.save(id)}>
          <Bookmark size={16} />
          {state.savedCareers.includes(id) ? "Saved career" : "Save career"}
        </Button>
        <Button onClick={() => actions.target(id)}>
          <Target size={16} />
          {state.target === id ? "Your target career" : "Set as target"}
        </Button>
      </PageHeading>
      <div className="detail-layout">
        <div className="stack">
          <Panel
            title="Your experience has a place here."
            subtitle="An illustrative connection, not a hiring prediction."
          >
            <div className="alignment">
              <strong>
                {matchFor(career, skills)}
                <span>%</span>
              </strong>
              <div>
                <h3>Skill alignment</h3>
                <p>
                  {matching.length} of {career.skills.length} listed skills are reflected in your
                  current profile.
                </p>
                <Progress value={matchFor(career, skills)} />
              </div>
            </div>
            <p className="body-copy">
              Your background in {matching.slice(0, 3).join(", ") || "your developing skills"} may
              translate into the day-to-day responsibilities of this role. Review these connections,
              then explore the areas you would like to develop.
            </p>
          </Panel>
          <Panel title="What this role looks like">
            <div className="duties">
              {career.duties.map((d, i) => (
                <div key={d}>
                  <span>0{i + 1}</span>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="The strengths you already bring">
            <div className="skill-rows">
              {matching.map((s) => (
                <a href={`#skilldna/${encodeURIComponent(s)}`} key={s}>
                  <CheckCircle2 size={18} />
                  <span>{s}</span>
                  <ArrowUpRight size={15} />
                </a>
              ))}
            </div>
            {!matching.length && (
              <p className="body-copy">
                Review your experience to identify relevant transferable skills.
              </p>
            )}
          </Panel>
          <Panel title="Your next development opportunities">
            <div className="skill-rows">
              {missing.map((s) => (
                <div key={s}>
                  <span className="skill-number">
                    <Target size={16} />
                  </span>
                  <span>
                    <strong>{s}</strong>
                    <small>
                      {learning.find((t) => t.skill === s)?.activity ||
                        "Explore a focused practice activity"}
                    </small>
                  </span>
                  <a href="#roadmap" className="text-link" onClick={() => actions.target(id)}>
                    Explore <ArrowUpRight size={14} />
                  </a>
                </div>
              ))}
            </div>
            {!missing.length && (
              <p className="body-copy">
                Your profile includes all the listed skills. Keep building practical examples to
                demonstrate them.
              </p>
            )}
          </Panel>
        </div>
        <div className="stack">
          <Panel title="Make this your direction" className="target-panel">
            <Target size={30} strokeWidth={1.3} />
            <p>Your target career keeps your skill gap analysis and learning roadmap focused.</p>
            <Button
              onClick={() => {
                actions.target(id);
                go("gaps");
              }}
            >
              View your skill gaps <ArrowRight size={16} />
            </Button>
            <Button variant="secondary" onClick={() => actions.compare(id)}>
              <GitCompareArrows size={16} />
              {state.compare.includes(id) ? "Remove from comparison" : "Add to comparison"}
            </Button>
          </Panel>
          <Panel title="A possible career pathway">
            <div className="career-path">
              {career.progression.map((p, i) => (
                <div key={p}>
                  <span>{i + 1}</span>
                  <p>{p}</p>
                </div>
              ))}
            </div>
            <p className="caption">
              Illustrative progression. Actual pathways depend on experience, qualifications, and
              employers.
            </p>
          </Panel>
          <Panel title="Other paths to consider">
            {careers
              .filter((c) => c.id !== id)
              .sort(
                (a, b) =>
                  b.skills.filter((s) => career.skills.includes(s)).length -
                  a.skills.filter((s) => career.skills.includes(s)).length,
              )
              .slice(0, 3)
              .map((c) => (
                <a className="related-link" href={`#careers/${c.id}`} key={c.id}>
                  {c.title}
                  <ChevronRight size={15} />
                </a>
              ))}
          </Panel>
        </div>
      </div>
      <DemoNotice />
    </>
  );
}
export function Comparison() {
  const { state, update } = useStore();
  const skills = approvedSkills(state);
  const selected = careers.filter((c) => state.compare.includes(c.id));
  const actions = useCareerActions();
  return (
    <>
      <a className="back-link" href="#careers">
        <ArrowLeft size={15} /> Career discovery
      </a>
      <PageHeading
        title="A little perspective goes a long way."
        description="Compare up to three careers and decide what feels right for your next chapter."
      />
      <div className="comparison-grid">
        {selected.map((c) => (
          <Panel
            key={c.id}
            title={c.title}
            action={
              <button
                className="icon-btn"
                aria-label={`Remove ${c.title} from comparison`}
                onClick={() => update({ compare: state.compare.filter((id) => id !== c.id) })}
              >
                <X size={17} />
              </button>
            }
          >
            <div className="comparison-match">
              {matchFor(c, skills)}
              <small>% alignment</small>
            </div>
            <Progress value={matchFor(c, skills)} />
            <h3 className="section-label">Relevant strengths</h3>
            <div className="tag-list">
              {c.skills
                .filter((s) => skills.includes(s))
                .map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
            </div>
            <h3 className="section-label">Skills to develop</h3>
            <div className="tag-list">
              {c.skills
                .filter((s) => !skills.includes(s))
                .map((s) => (
                  <Tag tone="warm" key={s}>
                    {s}
                  </Tag>
                ))}
            </div>
            <h3 className="section-label">Connection to your interests</h3>
            <p className="body-copy">
              {state.profile.industries.includes(c.industry)
                ? "This industry is one of your selected preferences."
                : "A new industry to consider beyond your current preferences."}
            </p>
            <h3 className="section-label">Suggested development</h3>
            {roadmapFor(c)
              .filter((t) => !skills.includes(t.skill))
              .map((t) => (
                <p className="compare-task" key={t.id}>
                  {t.activity}
                  <small>{t.duration}</small>
                </p>
              ))}
            <div className="stack compact-stack">
              <Button
                onClick={() => {
                  actions.target(c.id);
                  go("roadmap");
                }}
              >
                Choose this direction <ArrowRight size={15} />
              </Button>
              <Button variant="secondary" onClick={() => go(`careers/${c.id}`)}>
                View full career
              </Button>
            </div>
          </Panel>
        ))}
        {selected.length < 3 && (
          <a href="#careers" className="add-comparison">
            <Compass size={32} strokeWidth={1.3} />
            <h3>Add a career to compare</h3>
            <p>Explore your options side by side.</p>
            <span className="text-link">
              Explore careers <ArrowUpRight size={15} />
            </span>
          </a>
        )}
      </div>
      <DemoNotice />
    </>
  );
}
