// Word Count: a status bar item that follows the open file.
export function activate(context) {
  const item = velo.window.createStatusBarItem("right", 50);
  item.icon = "notes";
  item.command = "wordCount.show";
  context.subscriptions.push(item);

  const count = (doc) => {
    const text = doc.getText();
    const words = (text.match(/[\p{L}\p{N}_]+/gu) || []).length;
    return { words, lines: doc.lineCount };
  };
  const update = (doc) => {
    if (!doc) { item.hide(); return; }
    const c = count(doc);
    item.text = `${c.words} words`;
    item.tooltip = `${c.lines} lines, ${c.words} words`;
    item.show();
  };

  context.subscriptions.push(
    velo.window.onDidChangeActiveEditor((editor) => update(editor && editor.document)),
    velo.workspace.onDidChangeTextDocument(async (e) => {
      const editor = await velo.window.getActiveEditor();
      if (editor && editor.document.uri === e.document.uri) update(e.document);
    }),
    velo.commands.registerCommand("wordCount.show", async () => {
      const editor = await velo.window.getActiveEditor();
      if (!editor) return velo.window.showWarningMessage("Open a file first.");
      const c = count(editor.document);
      velo.window.showInformationMessage(`${editor.document.fileName}: ${c.lines} lines, ${c.words} words.`);
    })
  );
  velo.window.getActiveEditor().then((e) => update(e && e.document));
}
