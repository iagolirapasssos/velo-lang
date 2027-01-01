// Shared site code: interface languages (EN/PT/ES), theme and syntax highlighting.
export const I18N = {
  en: {
    guide: "Guide", book: "Book", bookRun: "Run", bookTitle: "Run the program", bookCode: "Code", bookStop: "Stop", bookStopped: "Stopped", bookClose: "Close", bookCopy: "Copy", bookOpen: "Open in the Playground", bookAnswer: "Your answer", bookSend: "Send", bookAsk: "The program is waiting for your answer", bookEmpty: "The program ended and showed nothing.", bookCut: "The output is too long: the program was stopped.", bookDone: "Mark as read", bookUndo: "Read", bookGo: "Continue reading", bookStart: "Start reading", bookRead: "{0} of {1} chapters read", bookRunHint: "Change the code and run it again: Ctrl+Enter",
    home: "Home", playground: "Playground", studioNav: "VelloScript Studio", docs: "Docs", download: "Download", github: "GitHub",
    tagline: "A modern language that is easy to learn and fast to run.",
    lead: "VelloScript is a compiled, high-level programming language built from scratch. Clean syntax for beginners, modern features for professionals, and it works with JavaScript, Python and C++.",
    tryNow: "Try it online", openStudio: "Open the web editor", getVelo: "Download VelloScript", readDocs: "Read the docs",
    featuresTitle: "Everything you expect from a modern language", featuresSub: "Designed to be friendly on day one and powerful for years.",
    f1t: "Easy to read", f1d: "No semicolons, no boilerplate. Code that reads like plain English.",
    f2t: "Compiled and checked", f2d: "Typos and mistakes are found before the program runs, with the line and a suggestion.",
    f3t: "Fast", f3d: "Compiles to optimized code run by a JIT engine, or to a single native executable.",
    f4t: "JavaScript, Python, C++", f4d: "Use npm packages, Python modules and C++ code from the same program.",
    f5t: "52 standard modules", f5d: "ai, ui, g3d, math, text, json, csv, http, files, dates, stats, matrices, graphs, tests and more.",
    f6t: "Modern features", f6d: "Pattern matching, classes, enums, async/await, generators, pipes, decorators, comprehensions.",
    f7t: "Everywhere", f7d: "Terminal on Windows, Linux and macOS, plus the browser.",
    f8t: "Your language", f8d: "Compiler messages in English, Portuguese and Spanish.",
    installTitle: "Install", installSub: "Download the executable for your system, or install with Node.js.", cliInstallTitle: "Install from the terminal", cliInstallSub: "One command finds your system, downloads VelloScript and puts it on your PATH. Then type velo version.", cliManual: "By hand", cliUnixHint: "Open the Terminal app and paste the line. You can read the script first: install.sh in the repository.", cliWinHint: "Open PowerShell (Start menu, type PowerShell) and paste the line. No administrator needed.", copy: "Copy",
    studioTitle: "VelloScript Studio, the editor for VelloScript", studioSub: "A code editor made only for VelloScript, like Sublime Text, with extensions like VS Code. Colors, completion, live errors and Run with Ctrl+B. The VelloScript compiler comes inside.", studioWin: "Installer, 64-bit", studioExt: "Write extensions", studioExtSub: "The extension API", studioWeb: "Open in the browser", studioWebSub: "Nothing to install",
    run: "Run", running: "Running...", output: "Output", examples: "Examples", share: "Share", copied: "Link copied", shareCopy: "Copy link", shareSection: "Copy the link to this section", shareEmail: "E-mail", shareFail: "Copy it from the address bar",
    showJs: "JS", clear: "Clear", theme: "Theme", ready: "Ready", compiledIn: "Finished in {0} ms", failed: "Failed",
    shortcut: "Ctrl+Enter runs the code", cite: "How to cite", footer: "VelloScript is free and open source under the Apache 2.0 license. Created by Francisco Iago Lira Passos.",
    next: "Next", prev: "Previous", tryIt: "Try it", interopTitle: "Works with the languages you already use",
    interopSub: "VelloScript has its own syntax and compiler, and connects directly to the three most used ecosystems.",
    terminalTitle: "Feels great in the terminal", reset: "Reset", lineCol: "Line {0}, column {1}",
  },
  pt: {
    guide: "Guia", book: "Livro", bookRun: "Executar", bookTitle: "Executar o programa", bookCode: "Código", bookStop: "Parar", bookStopped: "Parado", bookClose: "Fechar", bookCopy: "Copiar", bookOpen: "Abrir no Playground", bookAnswer: "A sua resposta", bookSend: "Enviar", bookAsk: "O programa espera a sua resposta", bookEmpty: "O programa terminou sem mostrar nada.", bookCut: "A saída ficou grande demais: o programa foi parado.", bookDone: "Marcar como lido", bookUndo: "Lido", bookGo: "Continuar lendo", bookStart: "Começar a ler", bookRead: "{0} de {1} capítulos lidos", bookRunHint: "Mude o código e rode de novo: Ctrl+Enter",
    home: "Início", playground: "Playground", studioNav: "VelloScript Studio", docs: "Documentação", download: "Baixar", github: "GitHub",
    tagline: "Uma linguagem moderna, fácil de aprender e rápida de rodar.",
    lead: "VelloScript é uma linguagem de programação compilada e de alto nível criada do zero. Sintaxe limpa para iniciantes, recursos modernos para profissionais, e funciona junto com JavaScript, Python e C++.",
    tryNow: "Experimente online", openStudio: "Abrir o editor web", getVelo: "Baixar o VelloScript", readDocs: "Ler a documentação",
    featuresTitle: "Tudo o que se espera de uma linguagem moderna", featuresSub: "Feita para ser amigável no primeiro dia e poderosa por anos.",
    f1t: "Fácil de ler", f1d: "Sem ponto e vírgula, sem código repetitivo. Código que se lê como texto.",
    f2t: "Compilada e verificada", f2d: "Erros de digitação e enganos aparecem antes de rodar, com a linha e uma sugestão.",
    f3t: "Rápida", f3d: "Compila para código otimizado executado por um motor JIT, ou para um executável nativo.",
    f4t: "JavaScript, Python, C++", f4d: "Use pacotes npm, módulos Python e código C++ no mesmo programa.",
    f5t: "52 módulos padrão", f5d: "ai, ui, g3d, math, text, json, csv, http, arquivos, datas, estatística, matrizes, grafos, testes e mais.",
    f6t: "Recursos modernos", f6d: "Pattern matching, classes, enums, async/await, geradores, pipes, decorators, compreensões.",
    f7t: "Em todo lugar", f7d: "Terminal no Windows, Linux e macOS, e também no navegador.",
    f8t: "No seu idioma", f8d: "Mensagens do compilador em inglês, português e espanhol.",
    installTitle: "Instalação", installSub: "Baixe o executável do seu sistema ou instale com Node.js.", cliInstallTitle: "Instalar pelo terminal", cliInstallSub: "Um comando descobre o seu sistema, baixa a VelloScript e coloca no PATH. Depois digite velo version.", cliManual: "Manualmente", cliUnixHint: "Abra o Terminal e cole a linha. Você pode ler o script antes: install.sh no repositório.", cliWinHint: "Abra o PowerShell (menu Iniciar, digite PowerShell) e cole a linha. Não precisa ser administrador.", copy: "Copiar",
    studioTitle: "VelloScript Studio, o editor da VelloScript", studioSub: "Um editor de código feito só para a VelloScript, como o Sublime Text, com extensões como o VS Code. Cores, completação, erros ao vivo e Rodar com Ctrl+B. O compilador da VelloScript já vem dentro.", studioWin: "Instalador, 64 bits", studioExt: "Criar extensões", studioExtSub: "A API de extensões", studioWeb: "Abrir no navegador", studioWebSub: "Sem instalar nada",
    run: "Rodar", running: "Rodando...", output: "Saída", examples: "Exemplos", share: "Compartilhar", copied: "Link copiado", shareCopy: "Copiar link", shareSection: "Copiar o link desta parte", shareEmail: "E-mail", shareFail: "Copie da barra de endereço",
    showJs: "JS", clear: "Limpar", theme: "Tema", ready: "Pronto", compiledIn: "Concluído em {0} ms", failed: "Falhou",
    shortcut: "Ctrl+Enter roda o código", cite: "Como citar", footer: "A VelloScript é livre e de código aberto, com a licença Apache 2.0. Criada por Francisco Iago Lira Passos.",
    next: "Próximo", prev: "Anterior", tryIt: "Testar", interopTitle: "Funciona com as linguagens que você já usa",
    interopSub: "VelloScript tem sintaxe e compilador próprios, e se conecta direto aos três ecossistemas mais usados.",
    terminalTitle: "Ótima no terminal", reset: "Restaurar", lineCol: "Linha {0}, coluna {1}",
  },
  es: {
    guide: "Guía", book: "Libro", bookRun: "Ejecutar", bookTitle: "Ejecutar el programa", bookCode: "Código", bookStop: "Parar", bookStopped: "Detenido", bookClose: "Cerrar", bookCopy: "Copiar", bookOpen: "Abrir en el Playground", bookAnswer: "Tu respuesta", bookSend: "Enviar", bookAsk: "El programa espera tu respuesta", bookEmpty: "El programa terminó sin mostrar nada.", bookCut: "La salida es demasiado larga: el programa se detuvo.", bookDone: "Marcar como leído", bookUndo: "Leído", bookGo: "Seguir leyendo", bookStart: "Empezar a leer", bookRead: "{0} de {1} capítulos leídos", bookRunHint: "Cambia el código y ejecútalo de nuevo: Ctrl+Enter",
    home: "Inicio", playground: "Playground", studioNav: "VelloScript Studio", docs: "Documentación", download: "Descargar", github: "GitHub",
    tagline: "Un lenguaje moderno, fácil de aprender y rápido de ejecutar.",
    lead: "VelloScript es un lenguaje de programación compilado y de alto nivel creado desde cero. Sintaxis limpia para principiantes, funciones modernas para profesionales, y funciona junto con JavaScript, Python y C++.",
    tryNow: "Pruébalo en línea", openStudio: "Abrir el editor web", getVelo: "Descargar VelloScript", readDocs: "Leer la documentación",
    featuresTitle: "Todo lo que esperas de un lenguaje moderno", featuresSub: "Pensado para ser amigable desde el primer día y potente por años.",
    f1t: "Fácil de leer", f1d: "Sin punto y coma, sin código repetitivo. Código que se lee como texto.",
    f2t: "Compilado y verificado", f2d: "Los errores aparecen antes de ejecutar, con la línea y una sugerencia.",
    f3t: "Rápido", f3d: "Compila a código optimizado ejecutado por un motor JIT, o a un ejecutable nativo.",
    f4t: "JavaScript, Python, C++", f4d: "Usa paquetes npm, módulos de Python y código C++ en el mismo programa.",
    f5t: "52 módulos estándar", f5d: "ai, ui, g3d, math, text, json, csv, http, archivos, fechas, estadística, matrices, grafos, pruebas y más.",
    f6t: "Funciones modernas", f6d: "Pattern matching, clases, enums, async/await, generadores, pipes, decoradores, comprensiones.",
    f7t: "En todas partes", f7d: "Terminal en Windows, Linux y macOS, y también en el navegador.",
    f8t: "En tu idioma", f8d: "Mensajes del compilador en inglés, portugués y español.",
    installTitle: "Instalación", installSub: "Descarga el ejecutable de tu sistema o instala con Node.js.", cliInstallTitle: "Instalar desde la terminal", cliInstallSub: "Un comando detecta tu sistema, descarga VelloScript y lo pone en el PATH. Luego escribe velo version.", cliManual: "A mano", cliUnixHint: "Abre la Terminal y pega la línea. Puedes leer el script antes: install.sh en el repositorio.", cliWinHint: "Abre PowerShell (menú Inicio, escribe PowerShell) y pega la línea. No hace falta ser administrador.", copy: "Copiar",
    studioTitle: "VelloScript Studio, el editor de VelloScript", studioSub: "Un editor de código hecho solo para VelloScript, como Sublime Text, con extensiones como VS Code. Colores, autocompletado, errores en vivo y Ejecutar con Ctrl+B. El compilador de VelloScript viene incluido.", studioWin: "Instalador, 64 bits", studioExt: "Crear extensiones", studioExtSub: "La API de extensiones", studioWeb: "Abrir en el navegador", studioWebSub: "Sin instalar nada",
    run: "Ejecutar", running: "Ejecutando...", output: "Salida", examples: "Ejemplos", share: "Compartir", copied: "Enlace copiado", shareCopy: "Copiar enlace", shareSection: "Copiar el enlace de esta parte", shareEmail: "Correo", shareFail: "Cópialo de la barra de direcciones",
    showJs: "JS", clear: "Limpiar", theme: "Tema", ready: "Listo", compiledIn: "Terminado en {0} ms", failed: "Falló",
    shortcut: "Ctrl+Enter ejecuta el código", cite: "Cómo citar", footer: "VelloScript es libre y de código abierto, con la licencia Apache 2.0. Creado por Francisco Iago Lira Passos.",
    next: "Siguiente", prev: "Anterior", tryIt: "Probar", interopTitle: "Funciona con los lenguajes que ya usas",
    interopSub: "VelloScript tiene sintaxis y compilador propios, y se conecta directamente con los tres ecosistemas más usados.",
    terminalTitle: "Excelente en la terminal", reset: "Restaurar", lineCol: "Línea {0}, columna {1}",
  },
};

export function getLang() {
  const page = document.documentElement.dataset.docLang; // the documentation has one address for each language
  if (page) return page;
  const saved = localStorage.getItem("velo-lang");
  if (saved && I18N[saved]) return saved;
  const nav = (navigator.language || "en").slice(0, 2);
  return I18N[nav] ? nav : "en";
}
export function tr(key, ...a) {
  const d = I18N[getLang()] || I18N.en;
  return (d[key] ?? I18N.en[key] ?? key).replace(/\{(\d)\}/g, (_, i) => a[+i]);
}
export function applyI18n(root = document) {
  document.documentElement.lang = getLang();
  root.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = tr(el.dataset.i18n); });
  root.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = tr(el.dataset.i18nTitle); });
}
export function setupChrome(onLang) {
  const theme = localStorage.getItem("velo-theme");
  if (theme) document.documentElement.dataset.theme = theme;
  const sel = document.getElementById("lang");
  if (sel) {
    sel.value = getLang();
    sel.addEventListener("change", () => { localStorage.setItem("velo-lang", sel.value);
      const { docLang, docPage, docRoot } = document.documentElement.dataset;
      if (docLang) { location.href = docRoot + (sel.value === "en" ? "" : sel.value + "/") + docPage + ".html" + location.hash; return; }
      applyI18n(); onLang && onLang(sel.value); });
  }
  const tb = document.getElementById("theme");
  if (tb) tb.addEventListener("click", () => {
    const cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("velo-theme", next);
  });
  applyI18n();
}

// ---------- share a page of the docs ----------
// The menu is made of plain links, so it also works without this code. Here: the share window of the phone,
// the copy button, and the button beside each heading, which copies the address of that part.
export function setupShare(root = document) {
  const box = root.querySelector(".share");
  if (!box) return;
  const { url, title } = box.dataset, copyBtn = box.querySelector(".share-copy"), label = copyBtn.querySelector("[data-i18n]");
  const copy = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };
  const phone = () => typeof navigator.share === "function" && matchMedia("(pointer: coarse)").matches;
  box.querySelector("summary").addEventListener("click", (e) => {
    if (box.open || !phone()) return;
    e.preventDefault();
    navigator.share({ title, url }).catch((err) => { if (err.name !== "AbortError") box.open = true; });
  });
  copyBtn.addEventListener("click", async () => {
    label.textContent = tr((await copy(url)) ? "copied" : "shareFail");
    setTimeout(() => { label.textContent = tr("shareCopy"); }, 1800);
  });
  root.addEventListener("click", (e) => { if (box.open && (!box.contains(e.target) || e.target.closest(".share-menu a"))) box.open = false; });
  root.addEventListener("keydown", (e) => { if (e.key === "Escape" && box.open) { box.open = false; box.querySelector("summary").focus(); } });
  root.querySelectorAll(".anchor").forEach((a) => a.addEventListener("click", async () => {
    // the click itself goes to the part, so the address bar has the link too
    const icon = a.firstElementChild;
    if (!(await copy(url + a.getAttribute("href")))) return;
    icon.textContent = "check"; a.classList.add("done"); a.title = tr("copied");
    setTimeout(() => { icon.textContent = "link"; a.classList.remove("done"); a.title = tr("shareSection"); }, 1800);
  }));
}

// ---------- highlighting ----------
const KW = new Set("let var fn return if else while for in break continue match class extends self super true false nil and or not try catch finally throw use as async await enum pub is static extern loop defer yield type new step".split(" "));
const TYPES = new Set("int float num str bool list map set any void dict".split(" "));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function highlight(src) {
  let out = "", i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === "#") {
      let j;
      if (src[i + 1] === "[") { j = src.indexOf("]#", i + 2); j = j < 0 ? n : j + 2; }
      else { j = src.indexOf("\n", i); if (j < 0) j = n; }
      out += `<span class="tk-com">${esc(src.slice(i, j))}</span>`; i = j; continue;
    }
    if (c === '"' || c === "'") {
      const triple = src.startsWith(c.repeat(3), i);
      const q = triple ? c.repeat(3) : c;
      let j = i + q.length, s = "";
      out += `<span class="tk-str">${esc(q)}`;
      while (j < n && !src.startsWith(q, j) && (triple || src[j] !== "\n")) {
        if (src[j] === "\\") { s += src[j] + (src[j + 1] || ""); j += 2; continue; }
        if (src[j] === "{") {
          let k = j + 1, d = 1;
          while (k < n && d) { if (src[k] === "{") d++; else if (src[k] === "}") d--; k++; }
          out += esc(s) + `<span class="tk-interp">${esc(src.slice(j, k))}</span>`; s = ""; j = k; continue;
        }
        s += src[j++];
      }
      if (src.startsWith(q, j)) { s += q; j += q.length; }
      out += esc(s) + "</span>"; i = j; continue;
    }
    if (/[0-9]/.test(c)) { const m = /^(0x[0-9a-fA-F_]+|0b[01_]+|[0-9_]+(\.[0-9_]+)?(e[-+]?\d+)?)/.exec(src.slice(i)); out += `<span class="tk-num">${m[0]}</span>`; i += m[0].length; continue; }
    if (/[A-Za-z_\u00C0-\uFFFF]/.test(c)) {
      const m = /^[A-Za-z0-9_\u00C0-\uFFFF]+/.exec(src.slice(i))[0];
      const after = src.slice(i + m.length).match(/^\s*\(/);
      if (KW.has(m)) out += `<span class="tk-kw">${m}</span>`;
      else if (TYPES.has(m) || /^[A-Z]/.test(m)) out += `<span class="tk-type">${m}</span>`;
      else if (after) out += `<span class="tk-fn">${m}</span>`;
      else out += m;
      i += m.length; continue;
    }
    if (/[=+\-*/%<>!|&^~?:.]/.test(c)) { let j = i; while (j < n && /[=+\-*/%<>!|&^~?:.]/.test(src[j])) j++; out += `<span class="tk-op">${esc(src.slice(i, j))}</span>`; i = j; continue; }
    out += esc(c); i++;
  }
  return out;
}
