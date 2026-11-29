import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { accentColors, initialState, type DemoState } from "./data";

const STORAGE_KEY = "skilldna-demo-v1";
function load(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(initialState);
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !Array.isArray(parsed.skills) ||
      !Array.isArray(parsed.completed) ||
      typeof parsed.profile?.name !== "string"
    )
      return structuredClone(initialState);
    return {
      ...structuredClone(initialState),
      ...parsed,
      profile: { ...initialState.profile, ...parsed.profile },
      resume: { ...initialState.resume, ...parsed.resume },
    };
  } catch {
    return structuredClone(initialState);
  }
}
type Store = {
  state: DemoState;
  update: (change: Partial<DemoState> | ((s: DemoState) => Partial<DemoState>)) => void;
  toast: (text: string) => void;
  reset: () => void;
  message: string;
};
const Context = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(load);
  const [message, setMessage] = useState("");
  const toast = (text: string) => setMessage(text);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      setMessage("Your browser could not save progress. Please allow local storage.");
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme =
        state.theme === "system" ? (media.matches ? "dark" : "light") : state.theme;
      document.documentElement.style.setProperty(
        "--accent",
        accentColors[state.accent] || accentColors["Military Olive"],
      );
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [state]);
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 4500);
      return () => clearTimeout(timer);
    }
  }, [message]);
  const update: Store["update"] = (change) =>
    setState((s) => ({ ...s, ...(typeof change === "function" ? change(s) : change) }));
  return (
    <Context.Provider
      value={{
        state,
        update,
        toast,
        message,
        reset: () => {
          setState(structuredClone(initialState));
          toast("Demo data restored to its initial state.");
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useStore() {
  const value = useContext(Context);
  if (!value) throw new Error("StoreProvider is required");
  return value;
}
export function go(page: string) {
  window.location.hash = page;
}
