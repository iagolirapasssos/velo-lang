// What the type checker knows about the other files of a program: a record for each file, with its declarations
// and its own `use` lines, so a name can be followed from file to file. Records are made only when they are needed.

/** ast: the parsed file; file: its full path; load(source): the record of a file it uses, or null. */
export function moduleRecord(ast, file, load) {
  const decls = new Map(), uses = new Map();
  for (const s of ast.body || []) {
    if (!s) continue;
    if (["FnDecl", "ClassDecl", "EnumDecl", "TypeDecl"].includes(s.type)) decls.set(s.name, s);
    else if (s.type === "Use" && isLocalUse(s)) {
      if (s.names) for (const n of s.names) uses.set(n.as, { source: s.source, name: n.name });
      else uses.set(useName(s), { source: s.source, name: null });
    }
  }
  return { file, decls, uses, load };
}
export const isLocalUse = (s) => (!s.lang || s.lang === "file") && typeof s.source === "string" && /^\.{1,2}\//.test(s.source);
export const useName = (s) => s.alias || String(s.source).split(/[./]/).filter(Boolean).pop().replace(/\.vell?o$/, "");

/** Follows a name (Box, or t.Box) from a file to the declaration: {rec, node}, or null when it is not known. */
export function findDecl(rec, name, pubOnly = false, depth = 0) {
  if (!rec || depth > 20) return null;
  const dot = name.indexOf(".");
  if (dot > 0) {
    const u = rec.uses.get(name.slice(0, dot));
    return u && !u.name && !pubOnly ? findDecl(rec.load(u.source), name.slice(dot + 1), true, depth + 1) : null;
  }
  const node = rec.decls.get(name);
  if (node) return pubOnly && !node.isPub ? null : { rec, node };
  const u = pubOnly ? null : rec.uses.get(name);
  return u && u.name ? findDecl(rec.load(u.source), u.name, true, depth + 1) : null;
}
/** The class a class extends: {rec, node}, null when it has no parent, "unknown" when the parent is not known. */
export function parentDecl({ rec, node }) {
  const p = node.parent;
  if (!p) return null;
  const name = p.type === "Name" ? p.name : p.type === "Member" && p.obj.type === "Name" ? `${p.obj.name}.${p.prop}` : null;
  const d = name && findDecl(rec, name);
  return d && d.node.type === "ClassDecl" ? d : "unknown";
}
/** The class and its parents, the class first; ends with "unknown" when a parent is not known. */
export function classChain(d) {
  const out = [];
  for (let c = d, n = 0; c && n < 50; n++) { out.push(c); if (c === "unknown") break; c = parentDecl(c); }
  return out;
}
export const declId = ({ rec, node }) => `${rec.file}#${node.name}`;
