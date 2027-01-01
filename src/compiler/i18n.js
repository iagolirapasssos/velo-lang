// Compiler and CLI messages in English (default), Portuguese and Spanish.
// To add a language, add a column to every entry and register it in LANGS.

export const LANGS = ["en", "pt", "es"];

const M = {
  // type checker (velo check, and warnings before a program runs)
  tcType: ["'{0}' should be {1}, but this is {2}", "'{0}' deveria ser {1}, mas isto é {2}", "'{0}' debería ser {1}, pero esto es {2}"],
  tcDead: ["this line works something out and then throws it away. A line that starts with an operator does not continue the line above: put the whole expression on one line, or in brackets", "esta linha calcula algo e joga fora. Uma linha que começa com um operador não continua a linha de cima: ponha a expressão toda numa linha só, ou entre parênteses", "esta línea calcula algo y lo tira. Una línea que empieza con un operador no continúa la línea de arriba: pon toda la expresión en una sola línea, o entre paréntesis"],
  tcReturn: ["'{0}' should return {1}, but this is {2}", "'{0}' deveria devolver {1}, mas isto é {2}", "'{0}' debería devolver {1}, pero esto es {2}"],
  tcArg: ["Argument '{0}' of {1} should be {2}, but this is {3}", "O argumento '{0}' de {1} deveria ser {2}, mas isto é {3}", "El argumento '{0}' de {1} debería ser {2}, pero esto es {3}"],
  tcTooMany: ["{0} takes {1} argument(s), but gets {2}", "{0} recebe {1} argumento(s), mas recebeu {2}", "{0} recibe {1} argumento(s), pero recibió {2}"],
  tcMissing: ["{0} needs the argument(s) {1}", "{0} precisa do(s) argumento(s) {1}", "{0} necesita el/los argumento(s) {1}"],
  tcNoParam: ["{0} has no parameter named '{1}'", "{0} não tem parâmetro chamado '{1}'", "{0} no tiene un parámetro llamado '{1}'"],
  tcMath: ["'{0}' does not work with {1} and {2}", "'{0}' não funciona com {1} e {2}", "'{0}' no funciona con {1} y {2}"],
  tcUnary: ["'{0}' does not work with {1}", "'{0}' não funciona com {1}", "'{0}' no funciona con {1}"],
  tcOrder: ["'{0}' cannot compare {1} with {2}", "'{0}' não compara {1} com {2}", "'{0}' no compara {1} con {2}"],
  tcNotFn: ["'{0}' is {1}, not a function", "'{0}' é {1}, não uma função", "'{0}' es {1}, no una función"],
  tcNoMethod: ["{0} has no method '{1}'", "{0} não tem o método '{1}'", "{0} no tiene el método '{1}'"],
  tcWarning: ["warning", "aviso", "aviso"],
  tcFound: ["{0} type problem(s) found", "{0} problema(s) de tipo encontrado(s)", "{0} problema(s) de tipo encontrado(s)"],
  // @native functions
  nativeType: ["@native: '{0}' needs one of these types: int, float, bool, [int], [float] or [[float]]", "@native: '{0}' precisa de um destes tipos: int, float, bool, [int], [float] ou [[float]]", "@native: '{0}' necesita uno de estos tipos: int, float, bool, [int], [float] o [[float]]"],
  nativeKind: ["@native works with an ordinary function, not with async fn or fn*", "@native funciona com uma função comum, não com async fn nem fn*", "@native funciona con una función común, no con async fn ni fn*"],
  nativeTop: ["@native goes on a function at the top of the file, outside classes and other functions", "@native vai numa função no nível principal do arquivo, fora de classes e de outras funções", "@native va en una función en el nivel principal del archivo, fuera de clases y de otras funciones"],
  nativeAlone: ["@native does not go together with other decorators", "@native não combina com outros decoradores", "@native no se combina con otros decoradores"],
  nativeOption: ["@native knows one option: @native(reorder: true)", "@native conhece uma opção: @native(reorder: true)", "@native conoce una opción: @native(reorder: true)"],
  nativeStmt: ["@native functions work only with numbers, bool and lists of numbers: this statement cannot be used in them", "Funções @native trabalham só com números, bool e listas de números: este comando não pode ser usado nelas", "Las funciones @native trabajan solo con números, bool y listas de números: esta instrucción no se puede usar en ellas"],
  nativeExpr: ["@native functions work only with numbers, bool and lists of numbers: this cannot be used in them", "Funções @native trabalham só com números, bool e listas de números: isto não pode ser usado nelas", "Las funciones @native trabajan solo con números, bool y listas de números: esto no se puede usar en ellas"],
  nativeCall: ["@native functions can call only other @native functions of this file, with all their arguments in order, and the math functions", "Funções @native só podem chamar outras funções @native deste arquivo, com todos os argumentos em ordem, e as funções de matemática", "Las funciones @native solo pueden llamar a otras funciones @native de este archivo, con todos los argumentos en orden, y a las funciones matemáticas"],
  nativeName: ["@native: '{0}' is not known here. The function can use its parameters, its own variables, and let NAME = number at the top of the file", "@native: '{0}' não é conhecido aqui. A função pode usar os parâmetros, as próprias variáveis e let NOME = número no topo do arquivo", "@native: '{0}' no se conoce aquí. La función puede usar sus parámetros, sus propias variables y let NOMBRE = número al principio del archivo"],
  nativeMix: ["@native: '{0}' gets values of different types", "@native: '{0}' recebe valores de tipos diferentes", "@native: '{0}' recibe valores de tipos diferentes"],
  nativeAlias: ["@native: '{0}' is a list, and cannot be changed to another list", "@native: '{0}' é uma lista e não pode passar a ser outra lista", "@native: '{0}' es una lista y no puede pasar a ser otra lista"],
  nativeList: ["@native: a list of numbers does not fit here, or a list is needed", "@native: uma lista de números não cabe aqui, ou falta uma lista", "@native: una lista de números no cabe aquí, o falta una lista"],
  nativeRet: ["@native: {0} returns a value, so it needs the type of the result: fn {0}(...) -> float", "@native: {0} devolve um valor, então precisa do tipo do resultado: fn {0}(...) -> float", "@native: {0} devuelve un valor, así que necesita el tipo del resultado: fn {0}(...) -> float"],
  nativeRetList: ["@native: the result can be only a list made inside the function, always made the same way", "@native: o resultado só pode ser uma lista criada dentro da função, sempre do mesmo jeito", "@native: el resultado solo puede ser una lista creada dentro de la función, siempre de la misma manera"],
  nativeStep: ["@native: the step of a for needs to be a number written in the code, and not 0", "@native: o passo de um for precisa ser um número escrito no código, diferente de 0", "@native: el paso de un for tiene que ser un número escrito en el código, distinto de 0"],
  // compiler errors
  emojiName: [": emoji and symbols can go inside text, between quotes, but not in names", ": emoji e símbolos podem ir dentro de textos, entre aspas, mas não em nomes", ": los emoji y símbolos pueden ir dentro de textos, entre comillas, pero no en nombres"],
  unexpectedChar: ["Unexpected character '{0}'", "Caractere inesperado '{0}'", "Carácter inesperado '{0}'"],
  noTypeInFile: ["'{0}' is not a type: {1} has no pub class, enum or type with that name", "'{0}' não é um tipo: {1} não tem class, enum ou type pub com esse nome", "'{0}' no es un tipo: {1} no tiene class, enum o type pub con ese nombre"],
  spreadValue: ["'...' cannot be the value of a key. Put it on its own to copy a map in: {a: 1, ...other}", "'...' não pode ser o valor de uma chave. Use sozinho para copiar um mapa: {a: 1, ...outro}", "'...' no puede ser el valor de una clave. Úsalo solo para copiar un mapa: {a: 1, ...otro}"],
  openBrace: ["A '{' inside a text starts a value and needs its '}'. For the character itself, write \\{", "Um '{' dentro de um texto começa um valor e precisa do seu '}'. Para o próprio caractere, escreva \\{", "Una '{' dentro de un texto empieza un valor y necesita su '}'. Para el carácter mismo, escribe \\{"],
  unterminatedString: ["Unterminated string", "Texto (string) sem fechamento", "Cadena sin cerrar"],
  badEscape: ["Invalid escape {0}: use \\u{hex} with 1 to 6 hex digits, up to 10FFFF", "Escape inválido {0}: use \\u{hex} com 1 a 6 dígitos hexadecimais, até 10FFFF", "Escape no válido {0}: usa \\u{hex} con 1 a 6 dígitos hexadecimales, hasta 10FFFF"],
  badNumber: ["Invalid number '{0}'", "Número inválido '{0}'", "Número no válido '{0}'"],
  unterminatedComment: ["Unterminated block comment", "Comentário de bloco sem fechamento", "Comentario de bloque sin cerrar"],
  unterminatedExtern: ["Unterminated extern block", "Bloco extern sem fechamento", "Bloque extern sin cerrar"],
  expected: ["Expected {0} but found {1}", "Esperava {0} mas encontrou {1}", "Se esperaba {0} pero se encontró {1}"],
  expectedExpr: ["Expected an expression but found {0}", "Esperava uma expressão mas encontrou {0}", "Se esperaba una expresión pero se encontró {0}"],
  undefinedName: ["'{0}' is not defined", "'{0}' não foi definido", "'{0}' no está definido"],
  didYouMean: ["did you mean '{0}'?", "você quis dizer '{0}'?", "¿quisiste decir '{0}'?"],
  assignToLet: ["Cannot change '{0}' because it was declared with 'let'. Use 'var' for values that change.", "Não é possível mudar '{0}' porque foi declarado com 'let'. Use 'var' para valores que mudam.", "No se puede cambiar '{0}' porque se declaró con 'let'. Usa 'var' para valores que cambian."],
  numberField: ["A number has no field '{0}'. Its methods are abs, round, times, to_str, is_even and is_odd", "Um número não tem o campo '{0}'. Os métodos dele são abs, round, times, to_str, is_even e is_odd", "Un número no tiene el campo '{0}'. Sus métodos son abs, round, times, to_str, is_even e is_odd"],
  convertExists: ["{0} already exists: use --force to write over it, or -o to choose another place", "{0} já existe: use --force para escrever por cima, ou -o para escolher outro lugar", "{0} ya existe: usa --force para escribir encima, o -o para elegir otro lugar"],
  convertDone: ["{0} files converted. {1} lines to look at.", "{0} arquivos convertidos. {1} linhas para conferir.", "{0} archivos convertidos. {1} líneas por revisar."],
  getParams: ["'get {0}()' takes no parameters: it is read like a field", "'get {0}()' não recebe parâmetros: é lido como um campo", "'get {0}()' no recibe parámetros: se lee como un campo"],
  setParams: ["'set {0}(value)' takes exactly one parameter, the new value", "'set {0}(valor)' recebe exatamente um parâmetro, o valor novo", "'set {0}(valor)' recibe exactamente un parámetro, el valor nuevo"],
  useValue: ["'use' as a value needs a file or a package in quotes, like await use \"./editor\" or await use js \"three\"", "'use' como valor precisa de um arquivo ou pacote entre aspas, como await use \"./editor\" ou await use js \"three\"", "'use' como valor necesita un archivo o paquete entre comillas, como await use \"./editor\" o await use js \"three\""],
  patternNeedsValue: ["'{0}' with names in {} or [] needs a value to take them from, like {0} {a, b} = point", "'{0}' com nomes entre {} ou [] precisa de um valor de onde tirá-los, como {0} {a, b} = ponto", "'{0}' con nombres entre {} o [] necesita un valor de donde tomarlos, como {0} {a, b} = punto"],
  reservedMember: ["'{0}' cannot be the name of a field or method: VelloScript uses it for classes. Choose another name", "'{0}' não pode ser nome de campo ou método: a VelloScript usa esse nome nas classes. Escolha outro nome", "'{0}' no puede ser el nombre de un campo o método: VelloScript lo usa en las clases. Elige otro nombre"],
  redeclared: ["'{0}' is already declared in this scope", "'{0}' já foi declarado neste escopo", "'{0}' ya está declarado en este ámbito"],
  invalidAssign: ["Invalid assignment target", "Alvo de atribuição inválido", "Destino de asignación inválido"],
  breakOutside: ["'{0}' can only be used inside a loop", "'{0}' só pode ser usado dentro de um laço", "'{0}' solo se puede usar dentro de un bucle"],
  spreadPlace: ["'...' goes only inside a list, a map or a call: [...a, 1], {...m, x: 1}, f(...args)", "'...' só pode ser usado dentro de uma lista, um mapa ou uma chamada: [...a, 1], {...m, x: 1}, f(...args)", "'...' solo se usa dentro de una lista, un mapa o una llamada: [...a, 1], {...m, x: 1}, f(...args)"],
  returnInExpr: ["'return' cannot be used inside an if or match that gives a value; use an if statement instead", "'return' não pode ser usado dentro de um if ou match que produz um valor; use um if comum", "'return' no se puede usar dentro de un if o match que produce un valor; usa un if normal"],
  yieldOutside: ["'yield' can only be used inside a generator function (fn*)", "'yield' só pode ser usado dentro de uma função geradora (fn*)", "'yield' solo se puede usar dentro de una función generadora (fn*)"],
  superOutside: ["'super' can only be used inside a method of a class that extends another", "'super' só pode ser usado dentro de um método de uma classe que herda de outra", "'super' solo se puede usar dentro de un método de una clase que hereda de otra"],
  returnOutside: ["'return' can only be used inside a function", "'return' só pode ser usado dentro de uma função", "'return' solo se puede usar dentro de una función"],
  externAsync: ["'extern {0}' waits for another program, so it can only be used inside an 'async fn' or at the top level", "'extern {0}' espera outro programa, então só pode ser usado dentro de 'async fn' ou no nível principal", "'extern {0}' espera otro programa, así que solo se puede usar dentro de 'async fn' o en el nivel principal"],
  tooDeep: ["This expression is too long or too deeply nested (more than {0} levels): split it into several lines, for example with 'total += ...'", "Esta expressão é longa ou aninhada demais (mais de {0} níveis): divida em várias linhas, por exemplo com 'total += ...'", "Esta expresión es demasiado larga o anidada (más de {0} niveles): divídela en varias líneas, por ejemplo con 'total += ...'"],
  unknownType: ["'{0}' is not a type: no class, enum or type has that name here", "'{0}' não é um tipo: nenhuma class, enum ou type tem esse nome aqui", "'{0}' no es un tipo: ninguna class, enum o type tiene ese nombre aquí"],
  awaitOutside: ["'await' can only be used inside an 'async fn' or at the top level", "'await' só pode ser usado dentro de 'async fn' ou no nível principal", "'await' solo se puede usar dentro de 'async fn' o en el nivel principal"],
  selfOutside: ["'self' can only be used inside a class", "'self' só pode ser usado dentro de uma classe", "'self' solo se puede usar dentro de una clase"],
  useTopLevel: ["'use' must be at the top level of the file", "'use' deve ficar no nível principal do arquivo", "'use' debe estar en el nivel principal del archivo"],
  unknownModule: ["Unknown standard module '{0}'", "Módulo padrão desconhecido '{0}'", "Módulo estándar desconocido '{0}'"],
  unknownExtern: ["Unknown extern language '{0}'. Use js, py or cpp.", "Linguagem extern desconhecida '{0}'. Use js, py ou cpp.", "Lenguaje extern desconocido '{0}'. Usa js, py o cpp."],
  restLast: ["'...{0}' takes all the arguments that are left, so it must be the last parameter", "'...{0}' recebe todos os argumentos que sobram, então precisa ser o último parâmetro", "'...{0}' recibe todos los argumentos que quedan, así que debe ser el último parámetro"],
  restDefault: ["'...{0}' cannot have a default value: it is an empty list when there are no arguments left", "'...{0}' não pode ter valor padrão: é uma lista vazia quando não sobram argumentos", "'...{0}' no puede tener valor por defecto: es una lista vacía cuando no quedan argumentos"],
  duplicateParam: ["The parameter '{0}' appears twice", "O parâmetro '{0}' aparece duas vezes", "El parámetro '{0}' aparece dos veces"],
  pubAfterDefer: ["'pub' must come before 'defer' at the top of a file: move the pub declarations up", "'pub' precisa vir antes de 'defer' no topo do arquivo: mova as declarações pub para cima", "'pub' debe ir antes de 'defer' en el nivel superior del archivo: mueva las declaraciones pub hacia arriba"],
  returnType: ["This function returns {0}, but this value is a {1}", "Esta função devolve {0}, mas este valor é {1}", "Esta función devuelve {0}, pero este valor es {1}"],
  bigInt: ["{0} is too big to be stored exactly (the limit is 9007199254740991). Write it as text, or as a decimal like {0}.0 if an approximate value is fine", "{0} é grande demais para ficar exato (o limite é 9007199254740991). Escreva como texto, ou como decimal, por exemplo {0}.0, se um valor aproximado servir", "{0} es demasiado grande para ser exacto (el límite es 9007199254740991). Escríbalo como texto, o como decimal, por ejemplo {0}.0, si un valor aproximado sirve"],
  typeMismatch: ["Type mismatch: '{0}' is declared as {1} but gets a {2}", "Tipo incompatível: '{0}' é {1} mas recebe {2}", "Tipo incompatible: '{0}' es {1} pero recibe {2}"],
  // CLI
  usage: ["Usage", "Uso", "Uso"],
  compiled: ["Compiled {0} file(s) to {1}", "{0} arquivo(s) compilado(s) em {1}", "{0} archivo(s) compilado(s) en {1}"],
  circularUse: ["Circular use: {0}. Each file waits for the other one, so none of them can start. Put what they share in a third file, or load one of them inside a function with 'await use'", "use circular: {0}. Cada arquivo espera o outro, então nenhum consegue começar. Ponha o que eles dividem em um terceiro arquivo, ou carregue um deles dentro de uma função com 'await use'", "use circular: {0}. Cada archivo espera al otro, así que ninguno puede empezar. Pon lo que comparten en un tercer archivo, o carga uno de ellos dentro de una función con 'await use'"],
  selfUse: ["The file {0} uses itself: remove this line, its names are already here", "O arquivo {0} usa ele mesmo: tire esta linha, os nomes dele já estão aqui", "El archivo {0} se usa a sí mismo: quita esta línea, sus nombres ya están aquí"],
  noFile: ["File not found: {0}", "Arquivo não encontrado: {0}", "Archivo no encontrado: {0}"],
  checkOk: ["No problems found in {0}", "Nenhum problema encontrado em {0}", "No se encontraron problemas en {0}"],
  needTool: ["This needs '{0}' installed and on your PATH", "Isto precisa do '{0}' instalado e no PATH", "Esto necesita '{0}' instalado y en el PATH"],
  replHello: ["VelloScript {0}. Type help for help, exit or Ctrl+D to leave.", "VelloScript {0}. Digite help para ajuda, exit ou Ctrl+D para sair.", "VelloScript {0}. Escribe help para ayuda, exit o Ctrl+D para salir."],
  replHelp: ["  Write any VelloScript code: it runs when you press Enter. A block can span several lines.\n  Tab          complete a name\n  Up, Down     lines you typed before, also from other days\n  Ctrl+C       throw away what you are typing\n  :vars        list your variables\n  :clear       clear the screen (also clear)\n  exit         leave (also quit, :quit and Ctrl+D)\n  The commands of the terminal, like run and build: velo --help", "  Escreva qualquer código VelloScript: ele roda quando você aperta Enter. Um bloco pode ocupar várias linhas.\n  Tab                  completa um nome\n  Seta acima, abaixo   linhas que você já digitou, também de outros dias\n  Ctrl+C               descarta o que você está digitando\n  :vars                lista as suas variáveis\n  :clear               limpa a tela (também clear)\n  exit                 sai (também quit, :quit e Ctrl+D)\n  Os comandos do terminal, como run e build: velo --help", "  Escribe cualquier código VelloScript: se ejecuta cuando pulsas Enter. Un bloque puede ocupar varias líneas.\n  Tab                    completa un nombre\n  Flecha arriba, abajo   líneas que ya escribiste, también de otros días\n  Ctrl+C                 descarta lo que estás escribiendo\n  :vars                  lista tus variables\n  :clear                 limpia la pantalla (también clear)\n  exit                   sale (también quit, :quit y Ctrl+D)\n  Los comandos de la terminal, como run y build: velo --help"],
  replNoCommand: ["There is no command {0}. Type help to see them.", "Não existe o comando {0}. Digite help para ver todos.", "No existe el comando {0}. Escribe help para verlos."],
  replStopped: ["Stopped with Ctrl+C", "Interrompido com Ctrl+C", "Interrumpido con Ctrl+C"],
  replLeave: ["Type exit or press Ctrl+D to leave", "Digite exit ou aperte Ctrl+D para sair", "Escribe exit o pulsa Ctrl+D para salir"],
  usageVello: ["(vello works too)", "(vello também funciona)", "(vello también funciona)"],
  unknownCommand: ["Unknown command '{0}'", "Comando desconhecido '{0}'", "Comando desconocido '{0}'"],
  unknownOption: ["Unknown option '{0}'", "Opção desconhecida '{0}'", "Opción desconocida '{0}'"],
  needFile: ["Which file? velo {0} <file>", "Qual arquivo? velo {0} <arquivo>", "¿Qué archivo? velo {0} <archivo>"],
  seeHelp: ["All the commands: velo --help", "Todos os comandos: velo --help", "Todos los comandos: velo --help"],
  updNewest: ["VelloScript {0} is the newest version.", "A VelloScript {0} é a versão mais nova.", "VelloScript {0} es la versión más nueva."],
  updFound: ["VelloScript {0} is out (you have {1}).", "Saiu a VelloScript {0} (você tem a {1}).", "Salió VelloScript {0} (tienes la {1})."],
  updHow: ["To get it: velo update", "Para atualizar: velo update", "Para actualizar: velo update"],
  updDone: ["Updated to VelloScript {0}.", "Atualizado para a VelloScript {0}.", "Actualizado a VelloScript {0}."],
  updFailed: ["The update did not finish. You still have VelloScript {0}.", "A atualização não terminou. Você continua com a VelloScript {0}.", "La actualización no terminó. Sigues con VelloScript {0}."],
  updNoAnswer: ["Could not find out the newest version from {0}. Check your internet connection.", "Não foi possível saber a versão mais nova em {0}. Confira a sua internet.", "No se pudo saber la versión más nueva en {0}. Revisa tu conexión a internet."],
  updSudo: ["Only the administrator can write to {0}, so your password may be asked.", "Só o administrador pode gravar em {0}, então a sua senha pode ser pedida.", "Solo el administrador puede escribir en {0}, así que se puede pedir tu contraseña."],
  updNotGlobal: ["This VelloScript belongs to one project ({0}) or came from another tool. Update it there:", "Esta VelloScript é de um projeto ({0}) ou veio de outra ferramenta. Atualize por lá:", "Esta VelloScript es de un proyecto ({0}) o vino de otra herramienta. Actualízala allí:"],
  updSource: ["This VelloScript runs from its source code in {0}. To update it, in that folder:", "Esta VelloScript roda do código-fonte em {0}. Para atualizar, nessa pasta:", "Esta VelloScript se ejecuta desde su código fuente en {0}. Para actualizarla, en esa carpeta:"],
  updNoFile: ["There is no executable for {0} in the newest version.", "Não há executável para {0} na versão mais nova.", "No hay ejecutable para {0} en la versión más nueva."],
  updBadFile: ["{0} arrived damaged or changed (its SHA-256 is not the one of the release), so it was thrown away.", "{0} chegou com defeito ou alterado (o SHA-256 não é o do lançamento), então foi descartado.", "{0} llegó dañado o cambiado (su SHA-256 no es el del lanzamiento), así que se descartó."],
  updNoStart: ["The new version does not start on this computer.", "A versão nova não abre neste computador.", "La versión nueva no se inicia en esta computadora."],
  updHttps: ["VELO_UPDATE_URL must start with https://", "VELO_UPDATE_URL precisa começar com https://", "VELO_UPDATE_URL debe empezar con https://"],
  exeBuilt: ["Native executable written to {0}", "Executável nativo gravado em {0}", "Ejecutable nativo escrito en {0}"],
  newProject: ["Created project {0}. Run: cd {0} && velo run main.velo", "Projeto {0} criado. Rode: cd {0} && velo run main.velo", "Proyecto {0} creado. Ejecuta: cd {0} && velo run main.velo"],
  testsPassed: ["{0} passed, {1} failed", "{0} passaram, {1} falharam", "{0} pasaron, {1} fallaron"],
  errorWord: ["error", "erro", "error"],
  lineWord: ["line", "linha", "línea"],
  runtimeError: ["Runtime error", "Erro na execução", "Error de ejecución"],
};

let current = "en";

export function detectLang(env = typeof process !== "undefined" ? process.env : {}) {
  // English unless the user asks for another language (--lang or VELO_LANG); the system language is not used
  const raw = (env.VELO_LANG || "en").toLowerCase();
  for (const l of LANGS) if (raw.startsWith(l)) return l;
  return "en";
}

export function setLang(l) {
  if (LANGS.includes(l)) current = l;
  return current;
}

export function getLang() {
  return current;
}

export function t(key, ...args) {
  const row = M[key];
  if (!row) return key;
  const s = row[LANGS.indexOf(current)] || row[0];
  return s.replace(/\{(\d)\}/g, (_, i) => String(args[+i]));
}
