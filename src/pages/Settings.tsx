import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Laptop,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { accentColors } from "../data";
import { useStore } from "../store";
import { Button, Logo, Modal, PageHeading, Panel, Tag } from "../components";

export default function Settings() {
  const { state, update, toast, reset } = useStore();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <PageHeading
        eyebrow="A WORKSPACE THAT FEELS LIKE YOURS."
        title="Make yourself at home."
        description="Set your preferences, manage your demo data, and understand how this workspace works."
      />
      <div className="settings-layout">
        <div className="stack">
          <Panel title="Appearance" subtitle="Changes apply immediately and save automatically.">
            <h3 className="section-label">Choose your theme</h3>
            <div className="theme-options">
              {(
                [
                  { id: "light", name: "Light", icon: Sun },
                  { id: "dark", name: "Dark", icon: Moon },
                  { id: "system", name: "System default", icon: Laptop },
                ] as const
              ).map((t) => (
                <button
                  className={`theme-option ${state.theme === t.id ? "active" : ""}`}
                  onClick={() => {
                    update({ theme: t.id });
                    toast(`${t.name} theme applied.`);
                  }}
                  key={t.id}
                  aria-pressed={state.theme === t.id}
                >
                  <div className={`theme-mini theme-${t.id}`}>
                    <span />
                    <div>
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                  <span>
                    <t.icon size={15} />
                    {t.name}
                    {state.theme === t.id && <CheckCircle2 size={15} />}
                  </span>
                </button>
              ))}
            </div>
            <h3 className="section-label">Your accent color</h3>
            <p className="body-copy">
              Heritage-inspired colors, tuned for readable buttons and controls.
            </p>
            <div className="accent-options">
              {Object.entries(accentColors).map(([name, color]) => (
                <button
                  className={state.accent === name ? "active" : ""}
                  key={name}
                  onClick={() => update({ accent: name })}
                  aria-pressed={state.accent === name}
                >
                  <span style={{ background: color }}>
                    {state.accent === name && <Check size={15} />}
                  </span>
                  {name}
                </button>
              ))}
            </div>
            <div className="settings-row">
              <div>
                <h3>Back to the original palette</h3>
                <p>Warm ivory, military olive, and a fresh start.</p>
              </div>
              <Button
                variant="secondary"
                onClick={() => {
                  update({ theme: "light", accent: "Military Olive" });
                  toast("Default appearance restored.");
                }}
              >
                <RotateCcw size={15} />
                Reset theme
              </Button>
            </div>
          </Panel>
          <Panel title="Your preferences" subtitle="Keep your workspace focused on what helps you.">
            <div className="settings-row">
              <div>
                <h3>Demo notifications</h3>
                <p>Show local progress updates in your notification panel.</p>
              </div>
              <button
                className={`toggle ${state.notifications ? "on" : ""}`}
                role="switch"
                aria-checked={state.notifications}
                aria-label="Demo notifications"
                onClick={() => update({ notifications: !state.notifications })}
              >
                <span />
              </button>
            </div>
            <div className="settings-row">
              <div>
                <h3>Guidance and next steps</h3>
                <p>Show a recommended next action in the sidebar.</p>
              </div>
              <button
                className={`toggle ${state.showTips ? "on" : ""}`}
                role="switch"
                aria-checked={state.showTips}
                aria-label="Guidance and next steps"
                onClick={() => update({ showTips: !state.showTips })}
              >
                <span />
              </button>
            </div>
            <div className="settings-row">
              <div>
                <h3>Profile preferences</h3>
                <p>Update your details, goals, and preferred industries.</p>
              </div>
              <a className="text-link" href="#profile">
                Edit profile <ArrowUpRight size={15} />
              </a>
            </div>
          </Panel>
          <Panel
            title="Demo data management"
            subtitle="Your journey is saved in this browser only."
          >
            <div className="settings-row">
              <div>
                <h3>Reset demo data</h3>
                <p>
                  Restore Alex Morgan’s initial profile and clear saved items, progress, and
                  preferences.
                </p>
              </div>
              <Button variant="secondary" onClick={() => setConfirm(true)}>
                <RotateCcw size={15} />
                Reset demo
              </Button>
            </div>
          </Panel>
        </div>
        <div className="stack">
          <Panel className="appearance-preview" title="A little preview">
            <div className="preview-window">
              <div>
                <i />
                <i />
                <i />
              </div>
              <span className="mini-label">YOUR NEXT CHAPTER</span>
              <h2>
                Experience.
                <br />
                With possibility.
              </h2>
              <p>Built around the strengths you bring.</p>
              <span className="preview-button">
                Your next step <ArrowUpRight size={14} />
              </span>
              <Tag>
                <CheckCircle2 size={12} />
                {state.accent}
              </Tag>
            </div>
            <p className="caption">
              Live preview ·{" "}
              {state.theme === "system" ? "Following your device" : `${state.theme} mode`}
            </p>
          </Panel>
          <Panel title="Private by design">
            <ShieldCheck size={28} strokeWidth={1.4} />
            <p className="body-copy">
              No backend. No account service. No external AI. Your information stays in localStorage
              on this device.
            </p>
            <p className="body-copy">
              Do not enter classified, operational, or sensitive personal information. Anyone using
              this browser may access the demo data.
            </p>
          </Panel>
          <Panel title="About SkillDNA AI">
            <Logo />
            <p className="body-copy">From Service to Success.</p>
            <p className="body-copy">
              A frontend demonstration of a more human-centered approach to veteran career
              transition.
            </p>
            <Tag>AI-assisted demo simulation</Tag>
            <p className="caption">Hackathon edition · Version 1.0</p>
            <a className="text-link" href="#landing">
              Explore the product story <ArrowUpRight size={15} />
            </a>
          </Panel>
        </div>
      </div>
      {confirm && (
        <Modal title="Start fresh?" onClose={() => setConfirm(false)}>
          <p className="body-copy">
            This will remove your local edits, saved careers, mentor requests, opportunities, resume
            changes, and learning progress. Alex Morgan’s fictional demo profile and default
            appearance will be restored.
          </p>
          <p className="body-copy">
            <strong>This action cannot be undone.</strong>
          </p>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              Keep my progress
            </Button>
            <Button
              onClick={() => {
                reset();
                setConfirm(false);
              }}
            >
              <RotateCcw size={15} />
              Reset demo data
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
