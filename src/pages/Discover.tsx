import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  Check,
  Clock3,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { mentors, opportunities } from "../data";
import { useStore } from "../store";
import { Button, Empty, Modal, PageHeading, Tag } from "../components";

export function Mentorship() {
  const { state, update, toast } = useStore();
  const [query, setQuery] = useState(""),
    [industry, setIndustry] = useState("All industries"),
    [savedOnly, setSavedOnly] = useState(false),
    [selected, setSelected] = useState<(typeof mentors)[number] | null>(null);
  const results = mentors.filter(
    (m) =>
      `${m.name} ${m.role} ${m.expertise.join(" ")}`.toLowerCase().includes(query.toLowerCase()) &&
      (industry === "All industries" || m.industry === industry) &&
      (!savedOnly || state.savedMentors.includes(m.id)),
  );
  const save = (id: string) => {
    update({
      savedMentors: state.savedMentors.includes(id)
        ? state.savedMentors.filter((x) => x !== id)
        : [...state.savedMentors, id],
    });
    toast("Saved mentors updated.");
  };
  return (
    <>
      <PageHeading
        eyebrow="A NEW PERSPECTIVE CAN MAKE A DIFFERENCE."
        title="You don’t have to figure it out alone."
        description="Explore the kind of guidance that can help you take your next step."
      />
      <div className="section-banner">
        <Users size={23} />
        <div>
          <h3>Illustrative Demo Mentors</h3>
          <p>
            All profiles are fictional veterans who completed their own transitions. Requests are
            saved locally and do not contact a real person.
          </p>
        </div>
      </div>
      <div className="filter-bar">
        <label className="search-field">
          <Search size={17} />
          <input
            placeholder="Search mentors or expertise..."
            aria-label="Search mentors"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          value={industry}
          aria-label="Filter mentors by industry"
          onChange={(e) => setIndustry(e.target.value)}
        >
          <option>All industries</option>
          {[...new Set(mentors.map((m) => m.industry))].map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
        <button
          className={`btn btn-secondary ${savedOnly ? "selected" : ""}`}
          onClick={() => setSavedOnly(!savedOnly)}
        >
          <Bookmark size={16} />
          {savedOnly ? "Showing saved" : "Saved mentors"}
        </button>
        <button
          className="text-link"
          onClick={() => {
            setQuery("");
            setIndustry("All industries");
            setSavedOnly(false);
          }}
        >
          Clear filters
        </button>
      </div>
      <div className="mentor-grid">
        {results.map((m, i) => (
          <article className="mentor-card" key={m.id}>
            <div className="mentor-top">
              <span className={`mentor-avatar avatar-${i}`}>{m.initials}</span>
              <button
                className={`icon-btn ${state.savedMentors.includes(m.id) ? "is-saved" : ""}`}
                onClick={() => save(m.id)}
                aria-label={`Save ${m.name}`}
              >
                <Bookmark
                  size={18}
                  fill={state.savedMentors.includes(m.id) ? "currentColor" : "none"}
                />
              </button>
            </div>
            <span className="eyebrow">{m.industry}</span>
            <h2>{m.name}</h2>
            <h3>{m.role}</h3>
            <p className="mentor-transition">
              {m.service} veteran · {m.previousRole} · Transitioned {m.transitioned}
            </p>
            <div className="tag-list">
              {m.service === state.profile.service && <Tag>Shared service background</Tag>}
              {state.profile.industries.includes(m.industry) && (
                <Tag tone="warm">Matches your interests</Tag>
              )}
            </div>
            <p>{m.bio}</p>
            <div className="tag-list">
              {m.expertise.map((e) => (
                <Tag key={e}>{e}</Tag>
              ))}
            </div>
            <div className="mentor-availability">
              <span className="tiny-dot" />
              Illustrative availability · No real booking
            </div>
            <Button variant="secondary" onClick={() => setSelected(m)}>
              Meet {m.name.split(" ")[0]} <ArrowUpRight size={16} />
            </Button>
          </article>
        ))}
      </div>
      {!results.length && (
        <Empty
          title="Let’s widen the conversation."
          description="Try another search or clear your mentor filters."
        />
      )}
      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <div className="mentor-modal-intro">
            <span className="mentor-avatar">{selected.initials}</span>
            <div>
              <h3>{selected.role}</h3>
              <p>{selected.industry}</p>
              <Tag>Fictional demo mentor</Tag>
            </div>
          </div>
          <h3 className="section-label">Transition background</h3>
          <p className="body-copy">
            {selected.service} veteran · {selected.previousRole} · Transitioned{" "}
            {selected.transitioned}
          </p>
          <h3 className="section-label">About this mentor</h3>
          <p className="body-copy">{selected.bio}</p>
          <h3 className="section-label">Mentorship focus</h3>
          <p className="body-copy">{selected.focus}</p>
          <div className="tag-list">
            {selected.expertise.map((e) => (
              <Tag key={e}>{e}</Tag>
            ))}
          </div>
          <div className="privacy-note">
            <Clock3 size={20} />
            <p>
              Availability is illustrative. This action only records a simulated request in your
              browser. No real connection is established.
            </p>
          </div>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => save(selected.id)}>
              <Bookmark size={15} />
              {state.savedMentors.includes(selected.id) ? "Saved" : "Save mentor"}
            </Button>
            <Button
              disabled={state.requests.includes(selected.id)}
              onClick={() => {
                update({ requests: [...state.requests, selected.id] });
                toast("Demo request recorded locally. No real mentor has been contacted.");
              }}
            >
              {state.requests.includes(selected.id) ? (
                <>
                  <Check size={15} />
                  Demo request recorded
                </>
              ) : (
                <>
                  Simulate a request <ArrowRight size={15} />
                </>
              )}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function Opportunities() {
  const { state, update, toast } = useStore();
  const [query, setQuery] = useState(""),
    [category, setCategory] = useState("All opportunities"),
    [location, setLocation] = useState("All locations"),
    [savedOnly, setSavedOnly] = useState(false),
    [selected, setSelected] = useState<(typeof opportunities)[number] | null>(null);
  const results = opportunities.filter(
    (o) =>
      `${o.title} ${o.org} ${o.skills.join(" ")}`.toLowerCase().includes(query.toLowerCase()) &&
      (category === "All opportunities" || o.category === category) &&
      (location === "All locations" || o.location === location) &&
      (!savedOnly || state.savedOpportunities.includes(o.id)),
  );
  const save = (id: string) => {
    update({
      savedOpportunities: state.savedOpportunities.includes(id)
        ? state.savedOpportunities.filter((x) => x !== id)
        : [...state.savedOpportunities, id],
    });
    toast("Saved opportunities updated.");
  };
  return (
    <>
      <PageHeading
        eyebrow="YOUR NEXT OPPORTUNITY STARTS WITH EXPLORATION."
        title="See what’s possible."
        description="Explore roles, learning experiences, and programs for your next chapter."
      />
      <div className="section-banner">
        <BriefcaseBusiness size={23} />
        <div>
          <h3>A space to explore, not a live job board.</h3>
          <p>
            All organizations and listings are fictional demo content. No employer partnerships or
            real vacancies are implied.
          </p>
        </div>
      </div>
      <div className="page-tabs">
        <button className={!savedOnly ? "active" : ""} onClick={() => setSavedOnly(false)}>
          All opportunities
        </button>
        <button className={savedOnly ? "active" : ""} onClick={() => setSavedOnly(true)}>
          Saved <span>{state.savedOpportunities.length}</span>
        </button>
      </div>
      <div className="filter-bar">
        <label className="search-field">
          <Search size={17} />
          <input
            placeholder="Search opportunities or skills..."
            aria-label="Search opportunities"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Opportunity category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>All opportunities</option>
          {[...new Set(opportunities.map((o) => o.category))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Opportunity location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        >
          <option>All locations</option>
          {[...new Set(opportunities.map((o) => o.location))].map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <button
          className="text-link"
          onClick={() => {
            setQuery("");
            setCategory("All opportunities");
            setLocation("All locations");
            setSavedOnly(false);
          }}
        >
          Clear filters
        </button>
      </div>
      <div className="opportunity-list">
        {results.map((o) => (
          <article className="opportunity-card" key={o.id}>
            <span className="company-symbol">
              {o.org
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")}
            </span>
            <div className="opportunity-main">
              <div className="opportunity-tags">
                <span>{o.org}</span>
                <Tag tone="warm">Demo Listing</Tag>
              </div>
              <button className="opportunity-title" onClick={() => setSelected(o)}>
                {o.title}
              </button>
              <p>{o.description}</p>
              <div className="opportunity-meta">
                <span>
                  <MapPin size={13} />
                  {o.location}
                </span>
                <span>
                  <BriefcaseBusiness size={13} />
                  {o.category}
                </span>
                <span>{o.level}</span>
              </div>
            </div>
            <div className="opportunity-actions">
              <button
                className={`icon-btn ${state.savedOpportunities.includes(o.id) ? "is-saved" : ""}`}
                aria-label={`Save ${o.title}`}
                onClick={() => save(o.id)}
              >
                <Bookmark
                  size={18}
                  fill={state.savedOpportunities.includes(o.id) ? "currentColor" : "none"}
                />
              </button>
              <Button variant="secondary" onClick={() => setSelected(o)}>
                View details <ArrowUpRight size={15} />
              </Button>
            </div>
          </article>
        ))}
      </div>
      {!results.length && (
        <Empty
          title="Your search is just getting started."
          description="Try a different keyword or clear your filters."
        />
      )}
      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          <div className="tag-list">
            <Tag tone="warm">Demo Listing</Tag>
            <Tag>{selected.category}</Tag>
            <Tag>{selected.location}</Tag>
          </div>
          <h3 className="section-label">{selected.org} · Fictional organization</h3>
          <p className="body-copy">{selected.description}</p>
          <h3 className="section-label">Skills to bring</h3>
          <div className="tag-list">
            {selected.skills.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
          <h3 className="section-label">Experience level</h3>
          <p className="body-copy">{selected.level}</p>
          <div className="privacy-note">
            <BriefcaseBusiness size={20} />
            <p>
              This is not a real vacancy. Simulating an application records your interest locally.
              Nothing is submitted to an employer.
            </p>
          </div>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => save(selected.id)}>
              <Bookmark size={15} />
              {state.savedOpportunities.includes(selected.id) ? "Saved" : "Save listing"}
            </Button>
            <Button
              disabled={state.applications.includes(selected.id)}
              onClick={() => {
                update({ applications: [...state.applications, selected.id] });
                toast("Demo application recorded locally. No application has been submitted.");
              }}
            >
              {state.applications.includes(selected.id) ? (
                <>
                  <Check size={15} />
                  Demo interest recorded
                </>
              ) : (
                <>
                  Simulate application <ArrowRight size={15} />
                </>
              )}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
