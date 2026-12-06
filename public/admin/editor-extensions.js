CMS.registerEditorComponent({
  id: "equation",
  label: "Equation",
  fields: [
    {
      name: "latex",
      label: "LaTeX equation",
      widget: "text",
    },
  ],
  pattern: /^\$\$\s*\n([\s\S]*?)\n\$\$$/m,
  fromBlock: (match) => ({ latex: match[1] }),
  toBlock: (data) => `$$\n${data.latex}\n$$`,
  toPreview: (data) => `$$\n${data.latex}\n$$`,
});

const paperTemplate = [
  "## Abstract",
  "",
  "## 1. Introduction",
  "",
  "## 2. Related Works",
  "",
  "## 3. Methodology",
  "",
  "## 4. Experiments",
  "",
  "## 5. Conclusion",
].join("\n");

CMS.registerEditorComponent({
  id: "paper-template",
  label: "Paper Template",
  fields: [
    {
      name: "insert",
      label: "Insert the paper-note outline",
      widget: "boolean",
      default: true,
    },
  ],
  pattern: /^<!-- paper-template -->$/m,
  fromBlock: () => ({ insert: true }),
  toBlock: (data) => (data.insert ? paperTemplate : ""),
  toPreview: (data) => (data.insert ? paperTemplate : ""),
});
