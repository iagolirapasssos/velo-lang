// Private temporary folders: one per user of the computer, that only this user can open.
// On a shared computer (a school lab) another user could otherwise put a file there and have it run
// as you, or own the folder so that you cannot run anything.
//   privateDir({ fs, path, os }, "velo-parallel") -> /tmp/velo-parallel-1000 (mode 700, owned by you)
export function privateDir({ fs, path, os }, name) {
  const uid = typeof process.getuid === "function" ? process.getuid() : null;
  const dir = path.join(os.tmpdir(), uid === null ? `${name}-${safeUser(os)}` : `${name}-${uid}`);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  if (uid !== null) {
    const st = fs.lstatSync(dir);
    if (!st.isDirectory() || st.isSymbolicLink() || st.uid !== uid) throw new Error(`Unsafe temporary folder: ${dir} belongs to another user. Remove it or set TMPDIR to a folder of yours.`);
    if ((st.mode & 0o077) !== 0) fs.chmodSync(dir, 0o700);
  }
  return dir;
}
const safeUser = (os) => { try { return os.userInfo().username.replace(/[^\w.-]/g, "_") || "user"; } catch { return "user"; } };
// write a file in one step (other runs never see it half written)
export function writeAtomic({ fs }, file, data) {
  const tmp = `${file}.${process.pid}.${Math.random().toString(36).slice(2)}`;
  fs.writeFileSync(tmp, data, { mode: 0o600 });
  fs.renameSync(tmp, file);
}
