import { useState } from "react";
import { ArrowUpRight, Check, Download, Eye, FileText, Plus, Sparkles, Trash2 } from "lucide-react";
import { approvedSkills } from "../data";
import { downloadResume } from "../pdf";
import { useStore } from "../store";
import { Button, Modal, PageHeading, Panel, Tag } from "../components";

export default function ResumeBuilder() {
  const { state, update, toast } = useStore();
  const [section, setSection] = useState("About you"),
    [preview, setPreview] = useState(false);
  const resume = state.resume,
    skills = approvedSkills(state);
  const updateResume = (change: Partial<typeof resume>) =>
    update({ resume: { ...resume, ...change } });
  const exportPDF = () => {
    downloadResume(
      [
        state.profile.name.toUpperCase(),
        `${state.profile.email} | ${state.profile.location}`,
        "",
        "PROFESSIONAL SUMMARY",
        resume.summary,
        "",
        "EXPERIENCE",
        ...resume.experiences.flatMap((e) => [
          e.title,
          `${e.organization} | ${e.period}`,
          ...e.description.split("\n"),
          "",
        ]),
        "SKILLS",
        skills.join(" | "),
        "",
        ...(resume.education ? ["EDUCATION", resume.education, ""] : []),
        ...(resume.certifications ? ["CERTIFICATIONS", resume.certifications, ""] : []),
        ...(resume.projects ? ["PROJECTS", resume.projects, ""] : []),
        ...(resume.achievements ? ["ACHIEVEMENTS", resume.achievements] : []),
      ],
      state.profile.name,
    );
    toast("Resume PDF downloaded. Review all details before sharing.");
  };
  const document = (
    <div className={`resume-paper template-${resume.template.toLowerCase()}`}>
      <header>
        <h2>{state.profile.name}</h2>
        <p>
          {state.profile.email} <span>·</span> {state.profile.location}
        </p>
      </header>
      {resume.summary && (
        <section>
          <h3>Professional Summary</h3>
          <p>{resume.summary}</p>
        </section>
      )}
      {resume.experiences.length > 0 && (
        <section>
          <h3>Professional Experience</h3>
          {resume.experiences.map((e) => (
            <div className="resume-job" key={e.id}>
              <h4>{e.title}</h4>
              <div>
                {e.organization}
                <span>{e.period}</span>
              </div>
              <ul>
                {e.description
                  .split("\n")
                  .filter(Boolean)
                  .map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      <section>
        <h3>Core Skills</h3>
        <p>{skills.join(" · ")}</p>
      </section>
      {(["education", "certifications", "projects", "achievements"] as const).map(
        (key) =>
          resume[key] && (
            <section key={key}>
              <h3>{key}</h3>
              <p className="preserve-lines">{resume[key]}</p>
            </section>
          ),
      )}
    </div>
  );
  return (
    <>
      <PageHeading
        eyebrow="YOUR EXPERIENCE. IN WORDS THAT OPEN DOORS."
        title="Tell your professional story."
        description="Build a clear, honest resume that helps civilian employers see what you bring."
      >
        <Button variant="secondary" onClick={() => setPreview(true)}>
          <Eye size={16} />
          Preview
        </Button>
        <Button onClick={exportPDF}>
          <Download size={16} />
          Export PDF
        </Button>
      </PageHeading>
      <div className="resume-demo-note">
        <FileText size={17} />
        <span>
          Starter content is <strong>fictional demo experience</strong>. Replace it with your own
          truthful information before using this resume. Edits save automatically.
        </span>
      </div>
      <div className="resume-layout">
        <div className="resume-editor">
          <div className="page-tabs compact-tabs">
            {["About you", "Experience", "Qualifications"].map((s) => (
              <button
                className={section === s ? "active" : ""}
                onClick={() => setSection(s)}
                key={s}
              >
                {s}
              </button>
            ))}
          </div>
          <Panel>
            {section === "About you" && (
              <div className="form-stack">
                <h2>The essentials</h2>
                <label>
                  Full name{" "}
                  <input
                    value={state.profile.name}
                    onChange={(e) =>
                      update({ profile: { ...state.profile, name: e.target.value } })
                    }
                  />
                </label>
                <label>
                  Email{" "}
                  <input
                    type="email"
                    value={state.profile.email}
                    onChange={(e) =>
                      update({ profile: { ...state.profile, email: e.target.value } })
                    }
                  />
                </label>
                <label>
                  Location{" "}
                  <input
                    value={state.profile.location}
                    onChange={(e) =>
                      update({ profile: { ...state.profile, location: e.target.value } })
                    }
                  />
                </label>
                <label>
                  Professional summary{" "}
                  <textarea
                    rows={7}
                    value={resume.summary}
                    onChange={(e) => updateResume({ summary: e.target.value })}
                  />
                </label>
                <Button
                  variant="secondary"
                  onClick={() => {
                    updateResume({ summary: state.profile.summary });
                    toast("Summary copied from your profile. No qualifications were added.");
                  }}
                >
                  <Sparkles size={16} />
                  Use my profile summary
                </Button>
                <p className="caption">
                  Demo suggestion uses your existing words. No experience or qualifications are
                  invented.
                </p>
                <h3 className="section-label">Skills from your profile</h3>
                <div className="tag-list">
                  {skills.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </div>
                <a className="text-link" href="#skilldna">
                  Edit your skills <ArrowUpRight size={15} />
                </a>
              </div>
            )}
            {section === "Experience" && (
              <div className="form-stack">
                <h2>Experience that tells a story</h2>
                <p className="body-copy">
                  Describe responsibilities and contributions in plain, professional language. Only
                  include facts you can stand behind.
                </p>
                {resume.experiences.map((exp, i) => (
                  <div className="experience-entry" key={exp.id}>
                    <div className="entry-top">
                      <h3>Experience {i + 1}</h3>
                      <button
                        className="icon-btn"
                        aria-label={`Remove experience ${i + 1}`}
                        onClick={() =>
                          updateResume({
                            experiences: resume.experiences.filter((e) => e.id !== exp.id),
                          })
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    {(["title", "organization", "period", "description"] as const).map((key) => (
                      <label key={key}>
                        {
                          {
                            title: "Role title",
                            organization: "Organization",
                            period: "Period",
                            description: "Responsibilities · one per line",
                          }[key]
                        }
                        {key === "description" ? (
                          <textarea
                            rows={6}
                            value={exp[key]}
                            onChange={(e) =>
                              updateResume({
                                experiences: resume.experiences.map((x) =>
                                  x.id === exp.id ? { ...x, [key]: e.target.value } : x,
                                ),
                              })
                            }
                          />
                        ) : (
                          <input
                            value={exp[key]}
                            onChange={(e) =>
                              updateResume({
                                experiences: resume.experiences.map((x) =>
                                  x.id === exp.id ? { ...x, [key]: e.target.value } : x,
                                ),
                              })
                            }
                          />
                        )}
                      </label>
                    ))}
                  </div>
                ))}
                <Button
                  variant="secondary"
                  onClick={() =>
                    updateResume({
                      experiences: [
                        ...resume.experiences,
                        {
                          id: crypto.randomUUID(),
                          title: "",
                          organization: "",
                          period: "",
                          description: "",
                        },
                      ],
                    })
                  }
                >
                  <Plus size={16} />
                  Add experience
                </Button>
              </div>
            )}
            {section === "Qualifications" && (
              <div className="form-stack">
                <h2>Make it your own</h2>
                <p className="body-copy">
                  These sections are intentionally blank. Add only qualifications, projects, and
                  achievements that are true for you.
                </p>
                {(["education", "certifications", "projects", "achievements"] as const).map(
                  (key) => (
                    <label className="capitalize" key={key}>
                      {key}
                      <textarea
                        rows={4}
                        value={resume[key]}
                        onChange={(e) => updateResume({ [key]: e.target.value })}
                        placeholder={`Add your ${key} (optional)`}
                      />
                    </label>
                  ),
                )}
              </div>
            )}
          </Panel>
        </div>
        <div className="resume-preview">
          <div className="resume-toolbar">
            <span>
              <Eye size={14} />
              LIVE PREVIEW
            </span>
            <label>
              Template{" "}
              <select
                aria-label="Resume template"
                value={resume.template}
                onChange={(e) => updateResume({ template: e.target.value })}
              >
                <option>Classic</option>
                <option>Modern</option>
                <option>Minimal</option>
              </select>
            </label>
          </div>
          {document}
          <div className="caption centered">
            <Check size={12} /> Changes saved in this browser · PDF exports as a clean, text-based
            document.
          </div>
        </div>
      </div>
      {preview && (
        <Modal title="Your resume preview" onClose={() => setPreview(false)} wide>
          {document}
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setPreview(false)}>
              Continue editing
            </Button>
            <Button onClick={exportPDF}>
              <Download size={16} />
              Download PDF
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
