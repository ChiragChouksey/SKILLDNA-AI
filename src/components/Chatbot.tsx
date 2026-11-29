import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, Sparkles, X } from "lucide-react";
import { approvedSkills, careers } from "../data";
import { useStore } from "../store";

type Msg = { from: "bot" | "user"; text: string };

const SUGGESTIONS = [
  "What careers match me?",
  "How does SkillDNA work?",
  "What should I learn next?",
  "How do I build my resume?",
];

function replyFor(input: string, skillsCount: number, targetTitle: string): { text: string; link?: string } {
  const q = input.toLowerCase();
  if (/^(hi|hello|hey|namaste|yo)\b/.test(q))
    return {
      text: `Hello! I'm the SkillDNA assistant — a scripted demo bot, not a real AI. I can point you to the right page: careers, skills, roadmap, resume, mentors, family resources, or settings. What would you like to explore?`,
    };
  if (/career|job|match|role|work/.test(q))
    return {
      text: `You currently have ${skillsCount} transferable skills mapped. Open Career Match to see all 9 demo career profiles ranked by skill alignment — you can save careers, compare up to 3, and set a target career that reshapes your gap analysis and roadmap.`,
      link: "careers",
    };
  if (/skill|dna|strength/.test(q))
    return {
      text: `SkillDNA maps the skills behind your experience to civilian relevance. Click any node on the graph to see how it may have developed and where it can take you — you can also approve or reject suggested skills.`,
      link: "skilldna",
    };
  if (/gap|missing|weakness/.test(q))
    return {
      text: `Skill Gap Analysis compares your skills against your target career — currently ${targetTitle}. It shows what you already bring, what to develop, and lets you mark skills as yours or in-progress.`,
      link: "gaps",
    };
  if (/learn|roadmap|study|course|milestone|task/.test(q))
    return {
      text: `Your Learning Roadmap is personalized around ${targetTitle}. Tasks are grouped into immediate, short-term, medium-term, and long-term phases — complete them to grow your skill profile. All activities are illustrative demo content.`,
      link: "roadmap",
    };
  if (/resume|cv|profile/.test(q))
    return {
      text: `The Resume Builder lets you edit every section, pick from 3 templates, preview live, and export a real PDF — all in plain civilian language. Your profile summary can be copied over with one click.`,
      link: "resume",
    };
  if (/mentor|guidance|coach/.test(q))
    return {
      text: `Mentorship shows fictional veteran mentors who completed their own transitions — filter by industry, save mentors, and simulate a request. Nothing contacts a real person; it's demo content.`,
      link: "mentorship",
    };
  if (/family|spouse|partner|relative/.test(q))
    return {
      text: `Family & Support has transition guides for families plus an opt-in progress snapshot — you control exactly what they see, and it never leaves this browser.`,
      link: "family",
    };
  if (/opportunit|listing|apprentice|certif|intern/.test(q))
    return {
      text: `Opportunities lists fictional jobs, internships, apprenticeships, certifications, and programs — all labeled Demo Listing. You can search, filter, save, and simulate applications locally.`,
      link: "opportunities",
    };
  if (/experience|background|story|edit.*profile/.test(q))
    return {
      text: `My Experience is a 5-step intake: background, responsibilities, skills, preferences, and review. Only share general, unclassified information — never operational details.`,
      link: "experience",
    };
  if (/theme|dark|light|color|setting|reset|notification/.test(q))
    return {
      text: `Settings has light/dark/system themes, 6 accent colors, notification toggles, and a confirmed Reset Demo Data option. Everything persists in this browser.`,
      link: "settings",
    };
  if (/help|what can you|command/.test(q))
    return {
      text: `Try asking about: careers, skills, skill gaps, learning, resume, mentors, family, opportunities, your experience, or settings. Or explore the sidebar — every page works.`,
    };
  return {
    text: `I'm a scripted demo assistant, so I can't answer that — but I can guide you to the right page. Try "What careers match me?", "How does SkillDNA work?", or "How do I build my resume?"`,
  };
}

export function Chatbot() {
  const { state } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      from: "bot",
      text: "Hi! I'm the SkillDNA guide — a scripted demo assistant (not real AI). Ask me about careers, skills, your roadmap, resume, mentors, or family support.",
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);
  const skillsCount = approvedSkills(state).length;
  const target = careers.find((c) => c.id === state.target) || careers[0];

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [msgs, open]);

  const send = (text?: string) => {
    const q = (text ?? input).trim();
    if (!q) return;
    setMsgs((m) => [...m, { from: "user", text: q }]);
    setInput("");
    const { text: answer, link } = replyFor(q, skillsCount, target.title);
    setTimeout(() => setMsgs((m) => [...m, { from: "bot", text: answer }]), 350);
    if (link) setTimeout(() => (window.location.hash = link), 900);
  };

  return (
    <>
      {open && (
        <div className="chat-panel" role="dialog" aria-label="SkillDNA assistant">
          <div className="chat-head">
            <span className="chat-avatar">
              <Sparkles size={17} />
            </span>
            <div>
              <strong>SkillDNA Assistant</strong>
              <small>AI-assisted demo simulation · scripted answers</small>
            </div>
            <button
              className="icon-btn"
              aria-label="Close assistant"
              onClick={() => setOpen(false)}
            >
              <X size={17} />
            </button>
          </div>
          <div className="chat-list" ref={listRef}>
            {msgs.map((m, i) => (
              <div key={i} className={`chat-msg ${m.from}`}>
                {m.text}
              </div>
            ))}
            {msgs.length === 1 && (
              <div className="chat-suggestions">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <form
            className="chat-input"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about careers, skills, roadmap..."
              aria-label="Ask the assistant"
            />
            <button type="submit" className="icon-btn" aria-label="Send message" disabled={!input.trim()}>
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
      <button
        className="chat-fab"
        aria-label={open ? "Close assistant" : "Open SkillDNA assistant"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={21} /> : <MessageCircle size={21} />}
      </button>
    </>
  );
}
