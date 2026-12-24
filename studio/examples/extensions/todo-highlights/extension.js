// TODO Highlights: diagnostics, a command with a quick pick and a quick fix (code action).
const find = (doc) => {
  const words = velo.workspace.getConfiguration("todo").get("words", ["TODO", "FIXME"]);
  const re = new RegExp(`#\\s*(${words.join("|")})\\b:?\\s*(.*)$`);
  const out = [];
  for (let line = 1; line <= doc.lineCount; line++) {
    const text = doc.lineAt(line).text;
    const m = re.exec(text);
    if (m) out.push({ line, column: m.index + 1, endColumn: text.length + 1, word: m[1], note: m[2] || "" });
  }
  return out;
};

export function activate(context) {
  const problems = velo.languages.createDiagnosticCollection("todo");
  context.subscriptions.push(problems);

  const refresh = (doc) => {
    if (!doc || doc.languageId !== "velo" || !doc.path) return;
    problems.set(doc.path, find(doc).map((t) => ({
      range: { start: { line: t.line, column: t.column }, end: { line: t.line, column: t.endColumn } },
      message: `${t.word}: ${t.note || "(no note)"}`,
      severity: t.word === "FIXME" ? "warning" : "info",
      source: "todo",
    })));
  };

  context.subscriptions.push(
    velo.workspace.onDidOpenTextDocument(refresh),
    velo.workspace.onDidChangeTextDocument((e) => refresh(e.document)),
    velo.workspace.onDidSaveTextDocument(refresh),
    velo.commands.registerCommand("todo.list", async () => {
      const editor = await velo.window.getActiveEditor();
      if (!editor) return;
      const items = find(editor.document).map((t) => ({ label: `${t.word}: ${t.note}`, description: `line ${t.line}`, icon: "check_box_outline_blank", line: t.line }));
      if (!items.length) return velo.window.showInformationMessage("No TODO comments in this file.");
      const pick = await velo.window.showQuickPick(items, { placeHolder: "Go to a TODO" });
      if (pick) await editor.revealLine(pick.line);
    }),
    velo.languages.registerCodeActionsProvider("velo", {
      provideCodeActions(doc, range) {
        return find(doc).filter((t) => t.line >= range.start.line && t.line <= range.end.line).map((t) => ({
          title: `Remove this ${t.word} comment`,
          kind: "quickfix",
          edits: [{ range: { start: { line: t.line, column: t.column }, end: { line: t.line, column: t.endColumn } }, text: "" }],
        }));
      },
    })
  );
  // files that were already open when the extension started
  velo.workspace.getOpenDocuments().then((docs) => docs.forEach(refresh));
}
