import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

async function loadTS(path) {
  const source = await readFile(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}

const {
  initialState,
  careers,
  learning,
  approvedSkills,
  matchFor,
  profileCompletion,
  inferSkills,
  roadmapFor,
} = await loadTS("../src/data.ts");
const { downloadResume } = await loadTS("../src/pdf.ts");
let count = 0;
function test(name, fn) {
  fn();
  count++;
  console.log(`PASS ${name}`);
}

test("initial fictional profile has eight reviewed skills", () =>
  assert.equal(approvedSkills(initialState).length, 8));
test("career alignment is requirement-based", () =>
  assert.equal(matchFor(careers[0], initialState.skills), 80));
test("an empty skill profile has zero alignment", () => assert.equal(matchFor(careers[0], []), 0));
test("all required skills produce full alignment", () =>
  careers.forEach((c) => assert.equal(matchFor(c, c.skills), 100)));
test("learning completion adds the related skill", () => {
  const state = { ...initialState, completed: ["data"] };
  assert(approvedSkills(state).includes("Data Analysis"));
  assert.equal(matchFor(careers[0], approvedSkills(state)), 90);
});
test("undoing completion removes an unreviewed derived skill", () =>
  assert(!approvedSkills({ ...initialState, completed: [] }).includes("Data Analysis")));
test("reviewed and learned skills are deduplicated", () => {
  const state = {
    ...initialState,
    skills: [...initialState.skills, "Data Analysis"],
    completed: ["data"],
  };
  assert.equal(approvedSkills(state).filter((s) => s === "Data Analysis").length, 1);
});
test("each roadmap is shaped around its target career", () => {
  careers.forEach((c) => {
    const tasks = roadmapFor(c);
    assert(tasks.length > 0);
    assert(tasks.every((t) => c.skills.includes(t.skill) || t.id === "story"));
    c.skills
      .filter((s) => !initialState.skills.includes(s))
      .forEach((skill) => assert(tasks.some((t) => t.skill === skill)));
  });
  assert.notDeepEqual(roadmapFor(careers[0]), roadmapFor(careers[3]));
});
test("every learning task has an understood skill", () =>
  assert(learning.every((t) => careers.some((c) => c.skills.includes(t.skill)))));
test("profile completion reflects entered data", () => {
  assert.equal(profileCompletion(initialState.profile), 100);
  assert(profileCompletion({ ...initialState.profile, summary: "", goals: "" }) < 100);
});
test("experience simulation is deterministic and grounded in keywords", () => {
  assert.deepEqual(inferSkills("Led a team and coordinated equipment schedules."), [
    "Leadership",
    "Team Management",
    "Strategic Planning",
    "Logistics",
  ]);
  assert.deepEqual(inferSkills(""), []);
  assert.deepEqual(inferSkills("training teams"), inferSkills("training teams"));
});

let pdfBlob;
let filename;
const originalCreate = URL.createObjectURL;
URL.createObjectURL = (blob) => {
  pdfBlob = blob;
  return "blob:test";
};
globalThis.document = {
  createElement: () => ({
    set download(value) {
      filename = value;
    },
    click() {},
  }),
};
downloadResume(
  [
    "ALEX MORGAN",
    "",
    "SUMMARY",
    ...Array.from({ length: 110 }, (_, i) => `Experience line ${i}: meaningful professional work.`),
  ],
  "Alex Morgan",
);
URL.createObjectURL = originalCreate;
const pdf = await pdfBlob.text();
test("PDF export creates a downloadable PDF with multiple pages", () => {
  assert.equal(filename, "Alex-Morgan-resume.pdf");
  assert.equal(pdfBlob.type, "application/pdf");
  assert(pdf.startsWith("%PDF-1.4"));
  assert(pdf.includes("/Count 3"));
  assert(pdf.endsWith("%%EOF"));
  const xref = Number(pdf.match(/startxref\n(\d+)/)[1]);
  assert.equal(pdf.slice(xref, xref + 4), "xref");
});
console.log(`\n${count} demo logic checks passed.`);
