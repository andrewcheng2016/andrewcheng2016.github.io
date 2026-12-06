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
