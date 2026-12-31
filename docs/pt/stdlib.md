# Referência da biblioteca padrão

A VelloScript vem com 52 módulos padrão. Importe um com `use name`. As [bibliotecas escritas em VelloScript](velo-libs.html) têm [a sua própria referência](libs-reference.html).

| Módulo | Para que serve |
|---|---|
| [`math`](#math) | Números: raízes, potências, trigonometria, primos, combinatória. |
| [`text`](#text) | Ferramentas de texto: maiúsculas e minúsculas, slugs, quebra de linhas, distância, e text.escape_html para textos que os visitantes enviaram. |
| [`string`](#string) | O mesmo que text. |
| [`lists`](#lists) | Ferramentas para listas. |
| [`maps`](#maps) | Ferramentas para mapas. |
| [`sets`](#sets) | Operações com conjuntos. |
| [`json`](#json) | Ler e escrever JSON. |
| [`time`](#time) | Relógios, cronômetros e medição. |
| [`date`](#date) | Datas: criar, formatar, comparar. `date.parse("2026-03-05")` e `date.today()` usam o calendário do computador (o fuso horário dele): uma data sem hora é aquele dia, onde quer que você esteja. |
| [`random`](#random) | Números aleatórios, sorteios, embaralhar, sementes. |
| [`regex`](#regex) | Expressões regulares. |
| [`fs`](#fs) | Arquivos e pastas (terminal). |
| [`path`](#path) | Caminhos de arquivos. |
| [`os`](#os) | Informações do sistema e execução de comandos. |
| [`env`](#env) | Variáveis de ambiente. |
| [`process`](#process) | O processo em execução. Tem tudo o que há em `os`, e também: |
| [`http`](#http) | Cliente HTTP e um pequeno servidor web: http.serve(port, handler, max_body: bytes, host: "0.0.0.0"). Ele atende só este computador, a menos que você passe host: "0.0.0.0"; corpos com mais de 10 MB recebem 413, erros na função recebem 500, e as respostas levam cabeçalhos seguros (nosniff e as políticas de frame e de referrer). Uma resposta de texto é enviada como HTML: passe por text.escape_html os textos que os visitantes enviaram, ou responda {body: ..., type: "text/plain"}. |
| [`url`](#url) | Ler e montar URLs. |
| [`crypto`](#crypto) | Hashes, tokens seguros, senhas protegidas (scrypt), criptografia pós-quântica em crypto.pq (ML-KEM, ML-DSA, SLH-DSA, X-Wing) e criptografia AES-256-GCM (crypto.encrypt(text, password) dificulta a adivinhação com scrypt e um sal aleatório). md5 e sha1 são antigos: não servem para senhas nem assinaturas. |
| [`base64`](#base64) | Codificação base64. |
| [`uuid`](#uuid) | Identificadores únicos. |
| [`csv`](#csv) | Ler e escrever CSV. |
| [`color`](#color) | Cores: hexadecimal, RGB, HSL, mistura. |
| [`vector`](#vector) | Vetores matemáticos com os operadores + - *. |
| [`matrix`](#matrix) | Matrizes: multiplicar, determinante, inversa, resolver sistemas. |
| [`stats`](#stats) | Estatística. |
| [`test`](#test) | Testes de unidade. Um programa com um teste que falhou termina com o código de saída 1, então `velo test` e as ferramentas de CI percebem a falha. |
| [`log`](#log) | Registro de mensagens por nível. |
| [`term`](#term) | Cores, tabelas e barras de progresso no terminal. |
| [`ai`](#ai) | Inteligência artificial: tensores, redes neurais, aprendizado de máquina, texto, modelos de linguagem. |
| [`ml`](#ml) | O mesmo que ai. |
| [`ui`](#ui) | Interfaces gráficas: janelas, botões, campos, listas, tabelas, gráficos, estado. |
| [`g3d`](#g3d) | Gráficos 3D escritos do zero: cenas, malhas, luzes, câmeras, animação. |
| [`dom`](#dom) | Páginas web: elementos, eventos e cronômetros, no lugar de JavaScript. |
| [`queue`](#queue) | Fila: o primeiro que entra é o primeiro que sai. |
| [`stack`](#stack) | Pilha: o último que entra é o primeiro que sai. |
| [`heap`](#heap) | Fila de prioridade. |
| [`graph`](#graph) | Grafos: busca em largura, busca em profundidade, menor caminho. |
| [`collections`](#collections) | Queue, Stack, Heap, Graph e Counter. |
| [`bits`](#bits) | Operações com bits. |
| [`iter`](#iter) | Sequências sob demanda, permutações, combinações. |
| [`async`](#async) | Rodar tarefas ao mesmo tempo, limites de tempo, novas tentativas. |
| [`events`](#events) | Emissores de eventos. |
| [`format`](#format) | Formatar bytes, durações, ordinais, algarismos romanos. |
| [`sort`](#sort) | Algoritmos e ferramentas de ordenação. |
| [`geometry`](#geometry) | Áreas, volumes, distâncias. |
| [`units`](#units) | Converter unidades (comprimento, massa, tempo, temperatura, dados). |
| [`money`](#money) | Formatos de moeda e contas seguras com dinheiro. |
| [`storage`](#storage) | Guardar valores pequenos entre uma execução e outra (localStorage na web, ~/.velo no terminal). |
| [`mem`](#mem) | Memória: ver quanto está em uso, liberar agora, objetos reaproveitados, blocos de números, referências fracas. |
| [`memory`](#memory) | O mesmo que mem. |
| [`parallel`](#parallel) | Programas paralelos: todos os núcleos da CPU (worker threads), memória compartilhada e vários computadores (velo worker). |

## Funções prontas

Funções e valores que funcionam em qualquer lugar, sem `use`.

| Como usar | O que faz |
|---|---|
| `print(...values, sep: " ", end: "\n")` | mostra valores, com `sep` entre eles e `end` depois do último |
| `println(...values)` | o mesmo que `print` |
| `input(prompt)` | mostra a pergunta e lê uma linha que a pessoa digita, como texto |
| `len(x)` | quantos itens, letras ou chaves um valor tem |
| `str(x)` | o valor como texto |
| `repr(x)` | o valor como você o escreveria no código: textos vêm com aspas, e números com todos os dígitos (`print` mostra 15) |
| `int(x, base = 10)` | um número inteiro a partir de um texto ou de um número com casas decimais, que perde as casas; também em outras bases: `int("ff", 16)` |
| `bigint(x)` | um número inteiro exato de qualquer tamanho |
| `float(x)` | um número a partir de um texto |
| `num(x)` | o mesmo que `float` |
| `bool(x)` | `false` para `false`, `nil`, 0 e tudo o que está vazio; `true` para o resto |
| `type(x)` | o nome do tipo: `"int"`, `"str"`, `"list"`... |
| `range(start, end, step = 1)` | os números de `start` até o anterior a `end`; `range(5)` começa em 0 |
| `list(x)` | uma lista com os itens de um texto, conjunto, intervalo ou gerador |
| `tuple(...items)` | uma lista que não pode ser mudada |
| `dict(pairs)` | um mapa feito de uma lista de pares `[chave, valor]`, ou a cópia de um mapa |
| `set(items)` | um conjunto: cada valor uma vez só |
| `freeze(x)` | trava uma lista ou um mapa, e mudar passa a ser erro; devolve o mesmo valor |
| `abs(x)` | o número sem o sinal |
| `min(a, b, ...)` | o menor valor, também de uma lista; `min(people, key: p => p.age)` compara por uma chave |
| `max(a, b, ...)` | o maior valor, com as mesmas formas de `min` |
| `sum(numbers, start = 0)` | soma os números de uma lista |
| `round(x, digits = 0)` | arredonda para essa quantidade de casas decimais |
| `floor(x)` | o número inteiro logo abaixo |
| `ceil(x)` | o número inteiro logo acima |
| `sqrt(x)` | raiz quadrada |
| `sign(x)` | -1, 0 ou 1, para negativo, zero ou positivo |
| `clamp(x, low, high)` | mantém um número entre dois limites |
| `lerp(a, b, t)` | o ponto entre `a` e `b`: `t` 0 dá `a`, 1 dá `b`, 0.5 dá o meio |
| `sorted(xs, key: f, reverse: false)` | uma lista nova em ordem |
| `reversed(xs)` | uma lista ou um texto novo, do fim para o começo |
| `enumerate(xs, start = 0)` | pares `[número, item]`, para laços que precisam da posição |
| `zip(a, b, ...)` | pares com os primeiros itens, os segundos e assim por diante, até acabar a lista mais curta |
| `keys(m)` | as chaves de um mapa, em uma lista |
| `values(m)` | os valores de um mapa, em uma lista |
| `items(m)` | os pares `[chave, valor]` de um mapa |
| `all(xs, f)` | se todos os itens contam como verdadeiro, ou se `f(item)` conta |
| `any(xs, f)` | se pelo menos um item conta como verdadeiro, ou se `f(item)` conta |
| `filter(xs, f)` | os itens para os quais `f(item)` é verdadeiro |
| `reduce(xs, f, start)` | junta os itens em um valor só: `f(até_agora, item)` para cada um |
| `each(xs, f)` | roda `f(item)` para cada item |
| `join(xs, sep = "")` | os itens em um texto só, com `sep` entre eles |
| `split(text, sep)` | corta um texto em `sep`, ou nos espaços quando não há `sep` |
| `char_list(text)` | os caracteres de um texto, em uma lista |
| `copy(x)` | uma lista, um mapa ou um conjunto novo com os mesmos itens |
| `deepcopy(x)` | uma cópia completa, que copia também as listas e os mapas de dentro |
| `hash(x)` | um número inteiro que é o mesmo para valores iguais; não serve para segurança |
| `assert(condition, message)` | para com um erro quando a condição é falsa |
| `Error(message, data)` | cria um erro para usar com `throw`; também é um tipo e uma classe que você pode estender |
| `panic(message)` | para com um erro |
| `sleep(seconds)` | espera, sem parar as outras tarefas |
| `chr(code)` | o caractere com esse número Unicode |
| `ord(character)` | o número Unicode de um caractere |
| `hex(n)` | o número na base 16: `"0xff"` |
| `bin(n)` | o número na base 2: `"0b101"` |
| `exit(code = 0)` | termina o programa |
| `now()` | o horário atual, em milissegundos desde 1970 |
| `rand()` | um número aleatório de 0 até antes de 1; também segue `random.seed` |
| `isnil(x)` | se o valor é `nil` |
| `is_int(x)` | se é um número inteiro |
| `is_float(x)` | se é um número com casas decimais |
| `is_str(x)` | se é um texto |
| `is_list(x)` | se é uma lista |
| `is_map(x)` | se é um mapa |
| `is_fn(x)` | se é uma função |
| `is_object(x)` | se tem campos ou itens: um mapa, uma lista, um conjunto ou um objeto de uma classe |
| `same(a, b)` | se são exatamente o mesmo valor; duas listas iguais são `==`, mas não `same` |
| `to_js(x)` | mapas como objetos comuns do JavaScript, em todos os níveis, para os pacotes que pedem isso |
| `format(template, ...values)` | coloca os valores nos `{}` de um modelo, com formatos: `format("\{.2f\}", 3.14159)` |
| `debug(...values)` | mostra cada valor com o tipo e devolve o primeiro |
| `fetch_json(url)` | busca um endereço da web e lê a resposta como JSON |
| `fetch_text(url)` | busca um endereço da web e lê a resposta como texto |
| `pi` | 3.14159... |
| `inf` | infinito |
| `nan` | "não é um número", o resultado de uma conta sem resposta |
| `argv` | as palavras digitadas depois do arquivo em `velo run file.velo ...`, em uma lista |

## Métodos de listas

As listas também têm todos os métodos dos arrays do JavaScript: `map`, `filter`, `find`, `some`, `every`, `slice`, `push`, `join` e outros.

| Como usar | O que faz |
|---|---|
| `xs.append(x)` | coloca um item no fim |
| `xs.extend(items)` | coloca todos os itens de outra lista |
| `xs.insert(i, x)` | coloca um item na posição `i` |
| `xs.remove(x)` | tira o primeiro item igual a `x`; diz se havia algum |
| `xs.remove_at(i)` | tira o item da posição `i` e o devolve |
| `xs.clear()` | tira tudo |
| `xs.first()` | o primeiro item, ou `nil` |
| `xs.last()` | o último item, ou `nil` |
| `xs.is_empty()` | se não há itens |
| `xs.contains(x)` | se algum item é igual a `x` |
| `xs.count(x)` | quantos itens são iguais a `x`, ou para quantos `x(item)` é verdadeiro quando `x` é uma função |
| `xs.index_of(x)` | a posição do primeiro item igual a `x`, ou -1 |
| `xs.sum()` | soma os números |
| `xs.avg()` | a média, ou 0 para uma lista vazia |
| `xs.min_value()` | o menor item |
| `xs.max_value()` | o maior item |
| `xs.sorted(key: f, reverse: false)` | uma lista nova em ordem |
| `xs.sort_by(f)` | coloca esta lista em ordem por `f(item)` |
| `xs.reversed()` | uma lista nova do fim para o começo |
| `xs.unique()` | uma lista nova sem repetições |
| `xs.shuffled()` | uma lista nova em ordem aleatória |
| `xs.chunk(n)` | uma lista de listas com até `n` itens cada |
| `xs.take(n)` | os primeiros `n` itens |
| `xs.skip(n)` | tudo depois dos primeiros `n` itens |
| `xs.each(f)` | roda `f(item, posição)` para cada item |
| `xs.group_by(f)` | um mapa de cada `f(item)` para a lista dos itens dele |
| `xs.sum_by(f)` | soma `f(item)` |
| `xs.zip(other)` | pares com os itens das duas listas |
| `xs.flatten()` | uma lista só, com os itens das listas de dentro |
| `xs.join_str(sep)` | os itens em um texto só |
| `xs.copy()` | uma lista nova com os mesmos itens |
| `xs.len()` | quantos itens |
| `xs.to_set()` | um conjunto com os itens |

## Métodos de texto

Os textos também têm todos os métodos das strings do JavaScript: `trim`, `slice`, `replace`, `repeat`, `padStart` e outros. Um método devolve um texto novo: o original nunca muda.

| Como usar | O que faz |
|---|---|
| `s.upper()` | em letras maiúsculas |
| `s.lower()` | em letras minúsculas |
| `s.strip(chars)` | sem os espaços das duas pontas, ou sem esses caracteres |
| `s.lstrip()` | sem os espaços do começo |
| `s.rstrip()` | sem os espaços do fim |
| `s.title()` | com maiúscula no começo de cada palavra |
| `s.capitalize()` | com a primeira letra maiúscula e o resto minúsculo |
| `s.contains(part)` | se `part` está no texto |
| `s.starts_with(part)` | se o texto começa com `part` |
| `s.ends_with(part)` | se o texto termina com `part` |
| `s.find(part)` | a posição de `part`, ou -1 |
| `s.count(part)` | quantas vezes `part` aparece |
| `s.is_digit()` | se tem só dígitos |
| `s.is_alpha()` | se tem só letras |
| `s.is_space()` | se tem só espaços |
| `s.is_empty()` | se é `""` |
| `s.lines()` | as linhas, em uma lista |
| `s.words()` | as palavras, em uma lista |
| `s.chars()` | os caracteres, em uma lista |
| `s.reverse()` | do fim para o começo |
| `s.replace_all(a, b)` | com todo `a` trocado por `b` |
| `s.format(...values)` | coloca os valores nos `{}` do texto |
| `s.center(width, fill = " ")` | no meio de `width` caracteres |
| `s.len()` | quantos caracteres |
| `s.to_int()` | um número inteiro |
| `s.to_float()` | um número |

## Métodos de números

Métodos que todo número tem.

| Como usar | O que faz |
|---|---|
| `n.times(f)` | roda `f(i)` para `i` de 0 até `n - 1` |
| `n.to_str()` | o número como texto |
| `n.abs()` | o número sem o sinal |
| `n.round(digits = 0)` | arredonda para essa quantidade de casas decimais |
| `n.is_even()` | se é par |
| `n.is_odd()` | se é ímpar |

## math

Números: raízes, potências, trigonometria, primos, combinatória.

```velo
use math
```

| Como usar | O que faz |
|---|---|
| `math.pi` | 3.14159... |
| `math.e` | 2.71828... |
| `math.tau` | duas vezes pi |
| `math.phi` | a proporção áurea, 1.618... |
| `math.inf` | infinito |
| `math.nan` | "não é um número" |
| `math.sqrt(x)` | raiz quadrada |
| `math.cbrt(x)` | raiz cúbica |
| `math.pow(x, y)` | `x` elevado a `y` |
| `math.exp(x)` | `e` elevado a `x` |
| `math.log(x, base)` | logaritmo; natural quando não há base |
| `math.log2(x)` | logaritmo na base 2 |
| `math.log10(x)` | logaritmo na base 10 |
| `math.sin(x)` | seno; os ângulos são em radianos |
| `math.cos(x)` | cosseno |
| `math.tan(x)` | tangente |
| `math.asin(x)` | o ângulo que tem esse seno |
| `math.acos(x)` | o ângulo que tem esse cosseno |
| `math.atan(x)` | o ângulo que tem essa tangente |
| `math.atan2(y, x)` | o ângulo do ponto (x, y) |
| `math.sinh(x)` | seno hiperbólico |
| `math.cosh(x)` | cosseno hiperbólico |
| `math.tanh(x)` | tangente hiperbólica |
| `math.hypot(a, b, ...)` | a raiz quadrada da soma dos quadrados |
| `math.floor(x)` | o número inteiro logo abaixo |
| `math.ceil(x)` | o número inteiro logo acima |
| `math.round(x, digits = 0)` | arredonda para essa quantidade de casas decimais |
| `math.trunc(x)` | corta as casas decimais |
| `math.abs(x)` | o número sem o sinal |
| `math.sign(x)` | -1, 0 ou 1 |
| `math.min(a, b, ...)` | o menor valor |
| `math.max(a, b, ...)` | o maior valor |
| `math.clamp(x, low, high)` | mantém um número entre dois limites |
| `math.lerp(a, b, t)` | o ponto entre `a` e `b`, com `t` de 0 a 1 |
| `math.radians(degrees)` | graus para radianos |
| `math.degrees(radians)` | radianos para graus |
| `math.gcd(a, b)` | máximo divisor comum |
| `math.lcm(a, b)` | mínimo múltiplo comum |
| `math.factorial(n)` | 1 × 2 × ... × n |
| `math.comb(n, k)` | de quantas formas se escolhem `k` de `n`, quando a ordem não importa |
| `math.perm(n, k)` | de quantas formas se escolhem `k` de `n`, quando a ordem importa |
| `math.is_prime(n)` | se é um número primo |
| `math.primes(limit)` | todos os primos até o limite |
| `math.fib(n)` | o número de Fibonacci da posição `n`, com `fib(0)` = 0 |
| `math.is_close(a, b, tolerance = 1e-9)` | se dois números são quase iguais |
| `math.big(x)` | um número inteiro como bigint |
| `math.map_range(x, a1, a2, b1, b2)` | leva um número da escala de `a1` a `a2` para a escala de `b1` a `b2` |

## text

Ferramentas de texto: maiúsculas e minúsculas, slugs, quebra de linhas, distância, e text.escape_html para textos que os visitantes enviaram.

```velo
use text
```

| Como usar | O que faz |
|---|---|
| `text.escape_html(s)` | deixa seguro, para pôr dentro de HTML, um texto que um visitante enviou |
| `text.upper(s)` | em letras maiúsculas |
| `text.lower(s)` | em letras minúsculas |
| `text.strip(s)` | sem os espaços das duas pontas |
| `text.title(s)` | com maiúscula no começo de cada palavra |
| `text.capitalize(s)` | com a primeira letra maiúscula e o resto minúsculo |
| `text.reverse(s)` | do fim para o começo |
| `text.repeat(s, n)` | o texto `n` vezes |
| `text.pad_left(s, width, fill = " ")` | preenche o lado esquerdo até `width` caracteres |
| `text.pad_right(s, width, fill = " ")` | preenche o lado direito até `width` caracteres |
| `text.center(s, width, fill = " ")` | no meio de `width` caracteres |
| `text.split(s, sep)` | corta em `sep`, ou nos espaços quando não há `sep` |
| `text.join(items, sep = "")` | os itens em um texto só |
| `text.lines(s)` | as linhas, em uma lista |
| `text.words(s)` | as palavras, em uma lista |
| `text.chars(s)` | os caracteres, em uma lista |
| `text.replace(s, a, b)` | com todo `a` trocado por `b` |
| `text.contains(s, part)` | se `part` está no texto |
| `text.starts_with(s, part)` | se o texto começa com `part` |
| `text.ends_with(s, part)` | se o texto termina com `part` |
| `text.count(s, part)` | quantas vezes `part` aparece |
| `text.find(s, part)` | a posição de `part`, ou -1 |
| `text.is_digit(s)` | se tem só dígitos |
| `text.is_alpha(s)` | se tem só letras |
| `text.slug(s)` | uma forma para endereços da web: `"Olá, mundo!"` vira `"ola-mundo"` |
| `text.remove_accents(s)` | sem acentos: `"ação"` vira `"acao"` |
| `text.truncate(s, length, end = "...")` | corta um texto longo nesse tamanho, já com `end` incluído |
| `text.wrap(s, width = 80)` | quebra em linhas de até `width` caracteres |
| `text.snake_case(s)` | `"myName"` vira `"my_name"` |
| `text.camel_case(s)` | `"my name"` vira `"myName"` |
| `text.kebab_case(s)` | `"myName"` vira `"my-name"` |
| `text.is_palindrome(s)` | se fica igual lido ao contrário, sem olhar espaços e sinais |
| `text.levenshtein(a, b)` | quantas letras é preciso trocar, pôr ou tirar para transformar `a` em `b` |
| `text.format(template, ...values)` | coloca os valores nos `{}` de um modelo |
| `text.ord(character)` | o número Unicode de um caractere |
| `text.chr(code)` | o caractere com esse número Unicode |

## string

O mesmo que text.

```velo
use string
```

## lists

Ferramentas para listas.

```velo
use lists
```

| Como usar | O que faz |
|---|---|
| `lists.range(start, end, step = 1)` | uma lista de números, sem o `end` |
| `lists.sum(xs)` | soma os números |
| `lists.min(xs)` | o menor item |
| `lists.max(xs)` | o maior item |
| `lists.sorted(xs, key: f, reverse: false)` | uma lista nova em ordem |
| `lists.reversed(xs)` | uma lista nova do fim para o começo |
| `lists.unique(xs)` | sem repetições |
| `lists.flatten(xs)` | uma lista só, com os itens das listas de dentro |
| `lists.chunk(xs, n)` | uma lista de listas com até `n` itens cada |
| `lists.zip(a, b, ...)` | pares com os itens das listas |
| `lists.enumerate(xs, start = 0)` | pares `[número, item]` |
| `lists.shuffle(xs)` | uma lista nova em ordem aleatória |
| `lists.first(xs)` | o primeiro item, ou `nil` |
| `lists.last(xs)` | o último item, ou `nil` |
| `lists.count(xs, x)` | quantos itens são iguais a `x` |
| `lists.index_of(xs, x)` | a posição de `x`, ou -1 |
| `lists.group_by(xs, f)` | um mapa de cada `f(item)` para a lista dos itens dele |
| `lists.partition(xs, f)` | duas listas: os itens para os quais `f(item)` é verdadeiro, e os outros |
| `lists.fill(n, value)` | uma lista de `n` valores iguais, ou de `value(i)` quando for uma função |
| `lists.repeat(xs, n)` | a lista `n` vezes, uma depois da outra |
| `lists.product(xs)` | multiplica todos os números |
| `lists.window(xs, n)` | cada grupo de `n` vizinhos, em ordem |
| `lists.binary_search(xs, x)` | a posição de `x` em uma lista que está em ordem, ou -1; rápida em listas longas |

## maps

Ferramentas para mapas.

```velo
use maps
```

| Como usar | O que faz |
|---|---|
| `maps.keys(m)` | as chaves, em uma lista |
| `maps.values(m)` | os valores, em uma lista |
| `maps.items(m)` | os pares `[chave, valor]` |
| `maps.has(m, key)` | se a chave existe |
| `maps.get(m, key, default = nil)` | o valor da chave, ou o valor padrão |
| `maps.set(m, key, value)` | dá um valor à chave |
| `maps.remove(m, key)` | tira a chave; diz se ela existia |
| `maps.merge(a, b, ...)` | um mapa novo com as chaves de todos; o último vence |
| `maps.size(m)` | quantas chaves |
| `maps.map_values(m, f)` | um mapa novo com `f(valor, chave)` no lugar de cada valor |
| `maps.filter(m, f)` | um mapa novo com as entradas para as quais `f(chave, valor)` é verdadeiro |
| `maps.invert(m)` | um mapa novo com os valores como chaves e as chaves como valores |
| `maps.from_pairs(pairs)` | um mapa a partir de uma lista de pares `[chave, valor]` |
| `maps.to_pairs(m)` | os pares `[chave, valor]` de um mapa |
| `maps.counter(xs)` | quantas vezes cada item aparece |
| `maps.default_get(m, key, make)` | o valor da chave; quando ela falta, `make()` cria o valor e ele fica no mapa |

## sets

Operações com conjuntos.

```velo
use sets
```

| Como usar | O que faz |
|---|---|
| `sets.of(...items)` | um conjunto com esses itens |
| `sets.from(xs)` | um conjunto com os itens de uma lista |
| `sets.union(a, b)` | os itens de qualquer um dos dois |
| `sets.intersection(a, b)` | os itens que estão nos dois |
| `sets.difference(a, b)` | os itens de `a` que não estão em `b` |
| `sets.symmetric_difference(a, b)` | os itens que estão em apenas um dos dois |
| `sets.is_subset(a, b)` | se todo item de `a` está em `b` |
| `sets.add(s, x)` | coloca um item |
| `sets.remove(s, x)` | tira um item; diz se ele existia |
| `sets.has(s, x)` | se o item existe |
| `sets.to_list(s)` | os itens, em uma lista |

## json

Ler e escrever JSON.

```velo
use json
```

| Como usar | O que faz |
|---|---|
| `json.parse(text)` | um texto JSON como mapas, listas e valores |
| `json.stringify(value, indent)` | um valor como texto JSON, com `indent` espaços por nível quando indicado |
| `json.pretty(value)` | um texto JSON fácil de ler |
| `json.read(file)` | lê um arquivo JSON |
| `json.write(file, value)` | salva um valor em um arquivo JSON |

## time

Relógios, cronômetros e medição.

```velo
use time
```

| Como usar | O que faz |
|---|---|
| `time.now()` | milissegundos desde 1970 |
| `time.seconds()` | segundos desde 1970 |
| `time.perf()` | um relógio preciso em milissegundos, para medir quanto algo demora |
| `time.sleep(seconds)` | espera, sem parar as outras tarefas |
| `time.measure(f)` | roda `f` e devolve `{value, ms}`: o resultado e quanto demorou |
| `time.timer()` | um cronômetro que começa agora; `.elapsed()` dá os milissegundos |
| `time.every(seconds, f)` | roda `f` repetidas vezes; `.stop()` encerra |
| `time.after(seconds, f)` | roda `f` uma vez, mais tarde; `.cancel()` desiste |

## date

Datas: criar, formatar, comparar. `date.parse("2026-03-05")` e `date.today()` usam o calendário do computador (o fuso horário dele): uma data sem hora é aquele dia, onde quer que você esteja.

```velo
use date
```

| Como usar | O que faz |
|---|---|
| `date.now()` | a data e a hora de agora |
| `date.today()` | hoje, como texto: `"2026-03-05"` |
| `date.parse(text)` | uma data a partir de um texto |
| `date.of(year, month, day = 1, hour = 0, minute = 0, second = 0)` | uma data a partir das partes; janeiro é 1 |
| `date.year(d)` | o ano; em todas estas funções, `d` pode ser uma data, um texto ou milissegundos |
| `date.month(d)` | o mês, de 1 a 12 |
| `date.day(d)` | o dia do mês |
| `date.weekday(d)` | o dia da semana, de 0 (domingo) a 6 (sábado) |
| `date.hour(d)` | a hora, de 0 a 23 |
| `date.minute(d)` | os minutos |
| `date.add_days(d, n)` | a data `n` dias depois, ou antes com um número negativo |
| `date.diff_days(a, b)` | os dias de `a` até `b` |
| `date.format(d, pattern = "YYYY-MM-DD")` | uma data como texto, com `YYYY`, `MM`, `DD`, `HH`, `mm` e `ss` |
| `date.iso(d)` | a forma internacional em UTC: `"2026-03-05T12:00:00.000Z"` |
| `date.timestamp(d)` | milissegundos desde 1970 |
| `date.is_leap(year)` | se o ano tem 366 dias |
| `date.days_in_month(year, month)` | quantos dias o mês tem |

## random

Números aleatórios, sorteios, embaralhar, sementes.

```velo
use random
```

| Como usar | O que faz |
|---|---|
| `random.seed(n)` | começa de um número ou texto fixo, para ter os mesmos resultados em toda execução, também dentro de `parallel` |
| `random.float(a = 0, b = 1)` | um número com casas decimais, de `a` até antes de `b` |
| `random.int(a, b)` | um número inteiro de `a` a `b`, com os dois incluídos |
| `random.choice(xs)` | um item da lista |
| `random.shuffle(xs)` | uma lista nova em ordem aleatória |
| `random.sample(xs, k)` | `k` itens diferentes |
| `random.bool(chance = 0.5)` | `true` com essa chance |
| `random.gauss(mean = 0, deviation = 1)` | um número da distribuição normal (curva de sino) |
| `random.string(length = 8, chars)` | letras e dígitos aleatórios; para senhas e segredos use `crypto.token` |
| `random.generator(seed = nil, stream = 0)` | números próprios, que nada mais no programa altera: `float`, `int`, `bool`, `gauss`, `exponential`, `gamma`, `beta`, `poisson`, `binomial`, `choice`, `shuffle`, `sample`, `floats(n)`, `gausses(n)`, e `state()` e `restore(state)` para parar e continuar |

## regex

Expressões regulares.

```velo
use regex
```

| Como usar | O que faz |
|---|---|
| `regex.compile(pattern, flags)` | prepara um padrão para usar muitas vezes |
| `regex.test(pattern, s, flags)` | se o padrão está no texto |
| `regex.match(pattern, s, flags)` | a primeira ocorrência e os grupos dela, em uma lista, ou `nil` |
| `regex.find_all(pattern, s, flags)` | todas as ocorrências; quando o padrão tem grupos, uma lista com os grupos de cada uma |
| `regex.replace(pattern, s, new)` | troca cada ocorrência por `new`, um texto ou uma função que recebe a ocorrência e os grupos dela |
| `regex.split(pattern, s)` | corta o texto em cada ocorrência |
| `regex.escape(s)` | um texto com os caracteres especiais protegidos, para procurar por ele do jeito que é |
| `regex.groups(pattern, s)` | os grupos com nome, `(?<year>\d+)`, em um mapa, ou `nil` |

## fs

Arquivos e pastas (terminal).

```velo
use fs
```

| Como usar | O que faz |
|---|---|
| `fs.read(file)` | o arquivo inteiro como texto |
| `fs.write(file, text)` | salva um texto no lugar do que havia |
| `fs.append(file, text)` | coloca texto no fim |
| `fs.read_lines(file)` | as linhas, em uma lista |
| `fs.read_bytes(file)` | os bytes, em uma lista de números de 0 a 255 |
| `fs.write_bytes(file, bytes)` | salva uma lista de bytes |
| `fs.exists(path)` | se o arquivo ou a pasta existe |
| `fs.is_dir(path)` | se é uma pasta |
| `fs.is_file(path)` | se é um arquivo |
| `fs.list(folder = ".")` | os nomes do que há em uma pasta |
| `fs.walk(folder = ".")` | todos os arquivos de uma pasta e das pastas dentro dela |
| `fs.mkdir(folder)` | cria uma pasta, e as que ficam acima dela se for preciso |
| `fs.remove(path)` | apaga um arquivo, ou uma pasta com tudo o que há nela, sem perguntar |
| `fs.copy(from, to)` | copia um arquivo ou uma pasta |
| `fs.rename(from, to)` | muda o nome ou o lugar |
| `fs.size(file)` | o tamanho em bytes |
| `fs.cwd()` | a pasta onde o programa roda |
| `fs.temp_dir()` | a pasta de arquivos temporários |

## path

Caminhos de arquivos.

```velo
use path
```

| Como usar | O que faz |
|---|---|
| `path.join(...parts)` | junta as partes: `"data/a.txt"` |
| `path.base(p)` | a última parte: `"a.txt"` |
| `path.dir(p)` | a pasta: `"data"` |
| `path.ext(p)` | a extensão, com o ponto: `".txt"` |
| `path.stem(p)` | o nome sem a extensão: `"a"` |
| `path.abs(p)` | o caminho completo |
| `path.normalize(p)` | sem `.` e `..` sobrando |
| `path.sep` | o separador do sistema: `/` ou `\` |

## os

Informações do sistema e execução de comandos.

```velo
use os
```

| Como usar | O que faz |
|---|---|
| `os.name()` | `"windows"`, `"macos"`, `"linux"` ou `"web"` |
| `os.arch()` | o tipo do processador, como `"x64"` ou `"arm64"` |
| `os.cpus()` | a quantidade de núcleos da CPU |
| `os.memory()` | a memória do computador, em bytes |
| `os.home()` | a pasta do usuário |
| `os.hostname()` | o nome do computador |
| `os.uptime()` | segundos desde que o computador foi ligado |
| `os.run(command, args)` | roda outro programa e espera: devolve `{code, out, err}`. Passe `args` em uma lista: sem ela, o texto vai para o shell do sistema, então nunca coloque nele texto de outras pessoas |
| `os.args()` | as palavras digitadas depois do arquivo, como em `argv` |
| `os.exit(code = 0)` | termina o programa |

## env

Variáveis de ambiente.

```velo
use env
```

| Como usar | O que faz |
|---|---|
| `env.get(name, default = nil)` | o valor de uma variável, ou o valor padrão |
| `env.set(name, value)` | muda uma variável para este programa e para os que ele iniciar |
| `env.has(name)` | se a variável existe |
| `env.all()` | todas as variáveis, em um mapa |

## process

O processo em execução. Tem tudo o que há em `os`, e também:

```velo
use process
```

| Como usar | O que faz |
|---|---|
| `process.pid()` | o número deste processo |
| `process.env` | o módulo `env` |

## http

Cliente HTTP e um pequeno servidor web: http.serve(port, handler, max_body: bytes, host: "0.0.0.0"). Ele atende só este computador, a menos que você passe host: "0.0.0.0"; corpos com mais de 10 MB recebem 413, erros na função recebem 500, e as respostas levam cabeçalhos seguros (nosniff e as políticas de frame e de referrer). Uma resposta de texto é enviada como HTML: passe por text.escape_html os textos que os visitantes enviaram, ou responda {body: ..., type: "text/plain"}.

```velo
use http
```

| Como usar | O que faz |
|---|---|
| `http.get(url)` | busca um endereço: devolve `{status, ok, text, json, headers}`. Estas funções precisam de `await` |
| `http.post(url, body)` | envia dados; um mapa ou uma lista vai como JSON |
| `http.request(method, url, body, headers)` | qualquer outro pedido: `"PUT"`, `"DELETE"`... |
| `http.get_json(url)` | só a resposta, lida como JSON |
| `http.get_text(url)` | só a resposta, como texto |
| `http.serve(port, handler)` | inicia um servidor; a função recebe `{method, path, query, headers, body, json()}` e devolve um texto, um mapa (enviado como JSON) ou `{status, type, headers, body}`. `.stop()` encerra. Veja [Um servidor seguro](server.html) |

## url

Ler e montar URLs.

```velo
use url
```

| Como usar | O que faz |
|---|---|
| `url.parse(u)` | as partes: `{scheme, host, path, query, hash}` |
| `url.encode(s)` | deixa um texto pronto para entrar em um endereço |
| `url.decode(s)` | desfaz o `encode` |
| `url.query(m)` | um mapa como `"a=1&b=2"` |
| `url.join(base, path)` | um endereço a partir de uma base e de um caminho relativo |

## crypto

Hashes, tokens seguros, senhas protegidas (scrypt), criptografia pós-quântica em crypto.pq (ML-KEM, ML-DSA, SLH-DSA, X-Wing) e criptografia AES-256-GCM (crypto.encrypt(text, password) dificulta a adivinhação com scrypt e um sal aleatório). md5 e sha1 são antigos: não servem para senhas nem assinaturas.

```velo
use crypto
```

| Como usar | O que faz |
|---|---|
| `crypto.encrypt(text, key)` | criptografa; a chave é uma senha ou 32 bytes |
| `crypto.decrypt(box, key)` | abre o que `encrypt` fez; dá erro se a chave estiver errada ou se a caixa tiver sido mudada |
| `crypto.hash_password(password)` | uma forma segura de guardar, no lugar da senha (terminal) |
| `crypto.verify_password(password, saved)` | se a senha combina com a forma guardada (terminal) |
| `crypto.token(bytes = 16)` | um segredo aleatório na base 16, para links e sessões |
| `crypto.random_bytes(n)` | `n` bytes aleatórios, bons para chaves |
| `crypto.sha256(s)` | a impressão digital SHA-256 de um texto |
| `crypto.hmac(key, s)` | uma impressão digital que só quem tem a chave consegue fazer: HMAC-SHA-256 (terminal) |
| `crypto.sha1(s)` | SHA-1, só para sistemas antigos (terminal) |
| `crypto.md5(s)` | MD5, só para sistemas antigos (terminal) |
| `crypto.pq` | criptografia pós-quântica: veja [a página dela](post-quantum.html) |

## base64

Codificação base64.

```velo
use base64
```

| Como usar | O que faz |
|---|---|
| `base64.encode(s)` | texto para base64 |
| `base64.decode(s)` | base64 para texto |
| `base64.url_encode(s)` | base64 que pode ir em endereços da web |

## uuid

Identificadores únicos.

```velo
use uuid
```

| Como usar | O que faz |
|---|---|
| `uuid.v4()` | um identificador único novo, com 36 caracteres |
| `uuid.short()` | um identificador curto, com 8 caracteres, para listas pequenas |
| `uuid.is_valid(s)` | se o texto é um identificador bem formado |

## csv

Ler e escrever CSV.

```velo
use csv
```

| Como usar | O que faz |
|---|---|
| `csv.parse(text, options)` | uma lista de mapas, com a primeira linha como chaves. Opções: `{sep: ";"}`, `{header: false}` para listas simples, `{raw: true}` para manter os números como texto |
| `csv.stringify(rows, options)` | uma lista de mapas ou de listas como texto CSV |
| `csv.read(file, options)` | lê um arquivo CSV |
| `csv.write(file, rows, options)` | salva um arquivo CSV |

## color

Cores: hexadecimal, RGB, HSL, mistura.

```velo
use color
```

| Como usar | O que faz |
|---|---|
| `color.rgb(r, g, b)` | uma cor `{r, g, b}`, com valores de 0 a 255 |
| `color.hex(r, g, b)` | o código usado na web: `"#ff8800"` |
| `color.from_hex(code)` | uma cor `{r, g, b}` a partir do código usado na web |
| `color.mix(a, b, t = 0.5)` | uma cor entre duas cores |
| `color.hsl_to_rgb(h, s, l)` | uma cor a partir de matiz (0 a 360), saturação e luminosidade (0 a 100) |
| `color.luminance(c)` | quão clara uma cor parece, de 0 a 1 |

## vector

Vetores matemáticos com os operadores + - *.

```velo
use vector
```

| Como usar | O que faz |
|---|---|
| `vector.Vec(x, y, ...)` | um vetor. Tem `x`, `y`, `z`, `len()`, `normalized()`, `dist(other)`, `dot(other)`, `cross(other)` e `to_list()`; `v * 2` muda o tamanho e `v * w` é o produto escalar |
| `vector.of(x, y, ...)` | o mesmo que `Vec` |
| `vector.zero(n = 2)` | um vetor com `n` zeros |
| `vector.dot(a, b)` | produto escalar |
| `vector.cross(a, b)` | produto vetorial, em três dimensões |

## matrix

Matrizes: multiplicar, determinante, inversa, resolver sistemas.

```velo
use matrix
```

| Como usar | O que faz |
|---|---|
| `matrix.Mat(rows)` | uma matriz a partir de uma lista de linhas, com `+`, `-` e `*`. Tem `rows`, `t()`, `det()`, `inverse()`, `solve(b)` e `to_list()`; `m[i]` é uma linha |
| `matrix.of(rows)` | o mesmo que `Mat` |
| `matrix.zeros(n, m)` | uma matriz de zeros |
| `matrix.identity(n)` | a matriz identidade |
| `matrix.det(m)` | determinante |
| `matrix.inverse(m)` | a inversa; dá erro quando ela não existe |
| `matrix.transpose(m)` | as linhas viram colunas |
| `matrix.solve(m, b)` | o `x` do sistema `m * x = b` |

## stats

Estatística.

```velo
use stats
```

| Como usar | O que faz |
|---|---|
| `stats.mean(xs)` | a média |
| `stats.median(xs)` | o valor do meio |
| `stats.mode(xs)` | o valor que mais aparece |
| `stats.variance(xs, sample = false)` | a variância; `true` para a variância de uma amostra |
| `stats.stdev(xs, sample = false)` | o desvio padrão |
| `stats.percentile(xs, p)` | o valor que tem `p`% dos dados abaixo dele |
| `stats.correlation(xs, ys)` | quanto duas listas andam juntas, de -1 a 1 |
| `stats.linear_regression(xs, ys)` | a reta mais próxima dos pontos: `{slope, intercept}` |
| `stats.histogram(xs, bins = 10)` | quantos valores caem em cada uma das faixas iguais |
| `stats.sum(xs)` | soma os números |
| `stats.min(xs)` | o menor |
| `stats.max(xs)` | o maior |
| `stats.range(xs)` | o maior menos o menor |
| `stats.clean(xs, ys)` | os valores sem `nil` e `nan`; com duas listas, `[xs, ys]` com os pares em que os dois existem |
| `stats.summary(xs)` | `{count, missing, mean, stdev, min, q1, median, q3, max}` dos valores que existem; `stdev` é o de uma amostra |

## test

Testes de unidade. Um programa com um teste que falhou termina com o código de saída 1, então `velo test` e as ferramentas de CI percebem a falha.

```velo
use test
```

| Como usar | O que faz |
|---|---|
| `test.run(name, f)` | roda um teste: ele passa quando `f` termina sem erro |
| `test.equal(got, expected, message)` | dá erro se os dois não forem iguais |
| `test.not_equal(a, b, message)` | dá erro se os dois forem iguais |
| `test.ok(x, message)` | dá erro se o valor não contar como verdadeiro |
| `test.throws(f, message)` | dá erro se `f` não lançar um erro |
| `test.close(a, b, tolerance = 1e-9)` | dá erro se os números não forem quase iguais |
| `test.summary()` | mostra quantos passaram e quantos falharam |
| `test.results()` | `{passed, failed, failures}` |

## log

Registro de mensagens por nível.

```velo
use log
```

| Como usar | O que faz |
|---|---|
| `log.debug(...values)` | uma mensagem para quem procura um problema; escondida no início |
| `log.info(...values)` | uma mensagem comum |
| `log.warn(...values)` | um aviso |
| `log.error(...values)` | um erro |
| `log.level(name)` | o nível menos importante que aparece: `"debug"`, `"info"`, `"warn"` ou `"error"` |

## term

Cores, tabelas e barras de progresso no terminal.

```velo
use term
```

| Como usar | O que faz |
|---|---|
| `term.red(s)` | texto vermelho, para usar dentro de `print` |
| `term.green(s)` | texto verde |
| `term.yellow(s)` | texto amarelo |
| `term.blue(s)` | texto azul |
| `term.magenta(s)` | texto magenta |
| `term.cyan(s)` | texto ciano |
| `term.gray(s)` | texto cinza |
| `term.bold(s)` | texto em negrito |
| `term.dim(s)` | texto apagado |
| `term.underline(s)` | texto sublinhado |
| `term.clear()` | limpa a tela |
| `term.width()` | quantos caracteres cabem em uma linha |
| `term.table(rows)` | mostra uma lista de mapas ou de listas como tabela |
| `term.progress(done, total, width = 30)` | uma barra de progresso, em texto |

## ai

Inteligência artificial: tensores, redes neurais, aprendizado de máquina, texto, modelos de linguagem.

```velo
use ai
```

| Como usar | O que faz |
|---|---|
| `ai.tensor(data)` | uma tabela de números para contas rápidas, com `+`, `-` e `*` |
| `ai.zeros(rows, cols = 1)` | um tensor de zeros |
| `ai.ones(rows, cols = 1)` | um tensor de uns |
| `ai.randn(rows, cols = 1)` | um tensor de números aleatórios (curva de sino) |
| `ai.eye(n)` | a matriz identidade |
| `ai.matmul(a, b)` | multiplicação de matrizes |
| `ai.model(layers, loss:, optimizer:, lr:)` | uma rede neural |
| `ai.dense(units, activation = "linear")` | uma camada totalmente conectada |
| `ai.dropout(rate = 0.5)` | uma camada que desliga uma parte dos valores durante o treinamento |
| `ai.load(file)` | uma rede salva com `save` |
| `ai.activations()` | os nomes das ativações |
| `ai.losses()` | os nomes das funções de perda |
| `ai.sigmoid(x)` | leva um número para a faixa de 0 a 1 |
| `ai.relu(x)` | o número, ou 0 quando ele é negativo |
| `ai.tanh(x)` | leva um número para a faixa de -1 a 1 |
| `ai.softmax(xs)` | transforma números em chances que somam 1 |
| `ai.linear_regression(x, y)` | ajusta uma reta, com `coef`, `intercept`, `predict` e `score` |
| `ai.knn(k = 3)` | classifica pelos `k` exemplos mais próximos: `.fit(x, y)`, `.predict(p)` |
| `ai.kmeans(points, k)` | separa os pontos em `k` grupos: `{labels, centers}` |
| `ai.naive_bayes(texts, labels)` | classifica textos pelas palavras: `.predict(text)` |
| `ai.train_test_split(x, y, test = 0.2)` | embaralha e divide os dados: `[x_train, x_test, y_train, y_test]` |
| `ai.one_hot(labels)` | cada rótulo como uma lista de zeros com um único 1 |
| `ai.normalize(x)` | cada coluna de 0 a 1: `.data`, e `.apply(row)` para dados novos |
| `ai.standardize(x)` | cada coluna com média 0 e desvio 1: `.data` e `.apply(row)` |
| `ai.accuracy(predicted, real)` | a fração de respostas certas |
| `ai.confusion_matrix(predicted, real)` | quantas vezes cada classe foi tomada por cada uma das outras: `{labels, matrix}` |
| `ai.seed(n)` | começa de um número fixo, para ter os mesmos resultados em toda execução |
| `ai.tokenize(text)` | as palavras de um texto, em minúsculas e sem acentos |
| `ai.bag_of_words(texts)` | quantas vezes cada palavra aparece: `{vocab, vectors}` |
| `ai.tfidf(texts)` | o mesmo, com mais peso para as palavras raras |
| `ai.cosine(a, b)` | quanto dois vetores se parecem, de -1 a 1 |
| `ai.markov(order = 2)` | um gerador de texto: `.train(text)`, `.generate(words)` |
| `ai.chat(prompt, provider:, model:, key:, system:)` | pergunta a um modelo de linguagem, com `await` |
| `ai.conversation(provider:, system:)` | uma conversa que lembra do que foi dito: `.ask(text)`, `.clear()` |
| `ai.embed(text)` | um texto como uma lista de números, para comparar significados, com `await` |
| `ai.providers()` | os nomes dos serviços |

## ml

O mesmo que ai.

```velo
use ml
```

## ui

Interfaces gráficas: janelas, botões, campos, listas, tabelas, gráficos, estado.

```velo
use ui
```

| Como usar | O que faz |
|---|---|
| `ui.app(title, render, theme:, accent:, background:)` | inicia um aplicativo; `render` devolve os componentes |
| `ui.state(value)` | dados que a tela mostra: mude `.value` e ela se atualiza |
| `ui.refresh()` | desenha de novo agora |
| `ui.column([...])` | componentes um embaixo do outro |
| `ui.col([...])` | o mesmo que `column` |
| `ui.row([...])` | componentes lado a lado |
| `ui.grid([...], cols: 3)` | componentes em uma grade |
| `ui.card([...])` | componentes em uma caixa |
| `ui.spacer(size)` | espaço vazio |
| `ui.divider()` | uma linha entre as partes |
| `ui.title(text)` | um título grande |
| `ui.heading(text, level = 2)` | um título menor, de 1 a 3 |
| `ui.text(text, muted:, size:, color:, bold:, align:)` | um parágrafo |
| `ui.badge(text)` | uma etiqueta pequena |
| `ui.icon(name, size:)` | um ícone do Google Material Symbols |
| `ui.stat(label, value)` | um número grande com a legenda dele |
| `ui.link(text, url)` | um link que abre em outra aba |
| `ui.image(url, width:, alt:)` | uma imagem; `alt` a descreve para quem não pode vê-la |
| `ui.button(label, on_click, kind:, icon:, disabled:)` | um botão |
| `ui.input(label, bind:, type:, placeholder:, on_enter:)` | um campo para texto ou número |
| `ui.textarea(label, bind:, rows:)` | um campo com várias linhas |
| `ui.checkbox(label, state, on_change:)` | uma caixa de sim ou não |
| `ui.slider(label, state, min:, max:, step:)` | uma barra para escolher um número |
| `ui.select(label, options, state)` | uma lista para escolher uma opção |
| `ui.tabs(names, state)` | abas; o estado guarda o número da que está aberta |
| `ui.progress(value, max = 100)` | uma barra de progresso |
| `ui.list(items, render)` | uma lista; `render(item, posição)` devolve cada linha |
| `ui.table(rows, columns:)` | uma tabela a partir de uma lista de mapas ou de listas |
| `ui.chart(values, kind: "bar", labels:, width:, height:)` | um gráfico de barras ou de linha (`"line"`) |
| `ui.canvas(draw, width:, height:)` | uma área para desenhar, com `clear`, `rect`, `circle`, `line`, `text` e `polygon` |
| `ui.element(x)` | coloca no aplicativo uma visualização `g3d` ou um elemento da página |
| `ui.html(s)` | HTML puro: nunca passe a ele um texto que uma pessoa digitou |
| `ui.toast(message, seconds = 2.5)` | uma mensagem que some sozinha |
| `ui.every(seconds, f)` | um cronômetro que para junto com o aplicativo |

## g3d

Gráficos 3D escritos do zero: cenas, malhas, luzes, câmeras, animação.

```velo
use g3d
```

| Como usar | O que faz |
|---|---|
| `g3d.scene(background:, fog:)` | uma cena: `.add(...)` coloca objetos e luzes nela |
| `g3d.camera(position:, target:, fov:)` | o ponto de vista |
| `g3d.view(scene, camera, width:, height:, controls:)` | a área onde a cena é desenhada: `.loop(f)`, `.draw()`, `.stop()`, `.on_key(f)` |
| `g3d.light(kind, color:, intensity:, direction:, position:)` | uma luz: `"ambient"`, `"directional"` ou `"point"` |
| `g3d.box(width, height, depth, color:)` | uma caixa |
| `g3d.cube(size)` | um cubo |
| `g3d.sphere(radius)` | uma esfera |
| `g3d.plane(width, depth)` | um chão plano |
| `g3d.cylinder(radius, height, top:)` | um cilindro; `top` é o raio da ponta de cima |
| `g3d.cone(radius, height)` | um cone |
| `g3d.torus(radius, tube)` | um anel |
| `g3d.mesh(positions, normals, indices)` | uma forma a partir dos triângulos dela |
| `g3d.obj(text)` | um modelo a partir do texto de um arquivo .obj |
| `g3d.group()` | objetos que se movem juntos |
| `g3d.vec3(x, y, z)` | um ponto ou uma direção no espaço |
| `g3d.color(c)` | as partes de uma cor, a partir do código ou de uma lista |
| `g3d.deg(degrees)` | graus para radianos, para as rotações |

## dom

Páginas web: elementos, eventos e cronômetros, no lugar de JavaScript.

```velo
use dom
```

| Como usar | O que faz |
|---|---|
| `dom.get(selector)` | o primeiro elemento, como `"#id"` ou `".class"` |
| `dom.all(selector)` | todos os elementos que servem |
| `dom.body()` | o corpo da página |
| `dom.create(tag, attributes, ...children)` | cria um elemento |
| `dom.add(parent, ...children)` | coloca elementos ou texto dentro de outro elemento |
| `dom.mount(...children)` | coloca elementos na página |
| `dom.remove(el)` | tira um elemento da página |
| `dom.text(el, s)` | lê o texto de um elemento, ou muda |
| `dom.html(el, s)` | lê ou muda o HTML puro: nunca passe a ele um texto que uma pessoa digitou |
| `dom.safe_html(el, s)` | coloca HTML sem scripts nem links perigosos |
| `dom.value(el, v)` | lê ou muda o que está em um campo |
| `dom.attr(el, name, value)` | lê ou muda um atributo |
| `dom.css(el, styles)` | muda o estilo, com um mapa |
| `dom.add_class(el, name)` | coloca uma classe CSS |
| `dom.remove_class(el, name)` | tira uma classe CSS |
| `dom.toggle_class(el, name)` | coloca a classe, ou tira se ela já estiver lá |
| `dom.on(el, event, f)` | roda `f(evento)` quando algo acontece; `el` pode ser `"window"` ou `"document"` |
| `dom.ready(f)` | roda `f` quando a página terminou de carregar |
| `dom.style(css)` | coloca regras CSS na página |
| `dom.title(s)` | lê ou muda o título da página |
| `dom.every(seconds, f)` | um cronômetro; `.stop()` encerra |
| `dom.frame(f)` | roda `f(segundos_desde_o_último)` a cada quadro da tela, para animações; `.stop()` encerra |
| `dom.url()` | o endereço da página |

## queue

Fila: o primeiro que entra é o primeiro que sai.

```velo
use queue
```

| Como usar | O que faz |
|---|---|
| `queue.Queue(items)` | uma fila: `push(x)`, `pop()` (o mais antigo, ou `nil`), `peek()`, `len()`, `is_empty()`, `to_list()` |
| `queue.new(items)` | o mesmo que `Queue` |

## stack

Pilha: o último que entra é o primeiro que sai.

```velo
use stack
```

| Como usar | O que faz |
|---|---|
| `stack.Stack(items)` | uma pilha: `push(x)`, `pop()` (o mais novo, ou `nil`), `peek()`, `len()`, `is_empty()`, `to_list()` |
| `stack.new(items)` | o mesmo que `Stack` |

## heap

Fila de prioridade.

```velo
use heap
```

| Como usar | O que faz |
|---|---|
| `heap.Heap(key, items)` | uma fila que entrega primeiro o menor `key(item)`: `push(x)`, `pop()`, `peek()`, `len()`, `is_empty()` |
| `heap.new(key, items)` | o mesmo que `Heap` |
| `heap.min(items)` | o menor número sai primeiro |
| `heap.max(items)` | o maior número sai primeiro |

## graph

Grafos: busca em largura, busca em profundidade, menor caminho.

```velo
use graph
```

| Como usar | O que faz |
|---|---|
| `graph.Graph(directed = false)` | um grafo: `add_node(n)`, `add_edge(a, b, weight = 1)`, `nodes()`, `neighbors(n)`, `bfs(start)`, `dfs(start)` e `shortest_path(a, b)`, que devolve `{path, cost}` ou `nil` |
| `graph.new(directed = false)` | o mesmo que `Graph` |

## collections

Queue, Stack, Heap, Graph e Counter.

```velo
use collections
```

| Como usar | O que faz |
|---|---|
| `collections.Counter(xs)` | conta itens: `add(x, n = 1)`, `get(x)`, `most_common(n)`, `to_map()` |
| `collections.counter(xs)` | o mesmo que `Counter` |
| `collections.Queue(items)` | a fila do módulo `queue` |
| `collections.queue(items)` | o mesmo que `Queue` |
| `collections.Stack(items)` | a pilha do módulo `stack` |
| `collections.stack(items)` | o mesmo que `Stack` |
| `collections.Heap(key, items)` | a fila de prioridade do módulo `heap` |
| `collections.heap(key, items)` | o mesmo que `Heap` |
| `collections.Graph(directed = false)` | o grafo do módulo `graph` |
| `collections.new(items)` | uma pilha nova; os nomes acima são mais claros |

## bits

Operações com bits.

```velo
use bits
```

| Como usar | O que faz |
|---|---|
| `bits.and(a, b)` | bits que são 1 nos dois |
| `bits.or(a, b)` | bits que são 1 em qualquer um dos dois |
| `bits.xor(a, b)` | bits que são 1 em apenas um |
| `bits.not(a)` | todos os bits ao contrário |
| `bits.shl(a, n)` | leva os bits `n` casas para a esquerda |
| `bits.shr(a, n)` | leva para a direita, mantendo o sinal |
| `bits.ushr(a, n)` | leva para a direita, preenchendo com zeros |
| `bits.count(n)` | quantos bits são 1 |
| `bits.get(n, i)` | o bit número `i`, 0 ou 1 |
| `bits.set(n, i)` | o número com o bit `i` em 1 |
| `bits.clear(n, i)` | o número com o bit `i` em 0 |
| `bits.to_bin(n, width = 0)` | os bits como texto, com zeros à esquerda até `width` |
| `bits.from_bin(s)` | um número a partir dos bits em texto |

## iter

Sequências sob demanda, permutações, combinações.

```velo
use iter
```

| Como usar | O que faz |
|---|---|
| `iter.count(start = 0, step = 1)` | números sem fim, um de cada vez |
| `iter.cycle(xs)` | os itens repetidos, sem fim |
| `iter.repeat(x, n)` | o mesmo valor `n` vezes, ou sem fim |
| `iter.take(it, n)` | os primeiros `n` valores, em uma lista |
| `iter.chain(a, b, ...)` | os valores de um depois dos valores do outro |
| `iter.map(it, f)` | `f(valor)`, calculado só quando é pedido |
| `iter.filter(it, f)` | os valores para os quais `f(valor)` é verdadeiro, um de cada vez |
| `iter.pairwise(xs)` | cada item com o seguinte |
| `iter.product(a, b, ...)` | todas as formas de pegar um item de cada lista |
| `iter.permutations(xs)` | todas as ordens dos itens |
| `iter.combinations(xs, k)` | todos os grupos de `k` itens |
| `iter.accumulate(xs, f)` | a soma até cada ponto, ou `f(até_agora, item)` até cada ponto |
| `iter.to_list(it)` | todos os valores, em uma lista |

## async

Rodar tarefas ao mesmo tempo, limites de tempo, novas tentativas.

```velo
use async
```

| Como usar | O que faz |
|---|---|
| `async.sleep(seconds)` | espera, sem parar as outras tarefas |
| `async.all(tasks)` | espera todas: uma lista de resultados |
| `async.race(tasks)` | a primeira que terminar, bem ou com erro |
| `async.any(tasks)` | a primeira que terminar bem |
| `async.timeout(task, seconds)` | dá erro se a tarefa demorar mais que isso |
| `async.run(f)` | inicia uma função sem esperar por ela |
| `async.retry(f, times = 3, wait = 0.2)` | tenta de novo quando dá erro, com `wait` segundos entre as tentativas |

## events

Emissores de eventos.

```velo
use events
```

| Como usar | O que faz |
|---|---|
| `events.Emitter()` | envia mensagens entre as partes de um programa: `on(name, f)`, `once(name, f)`, `off(name, f)`, `emit(name, ...values)` |
| `events.new()` | o mesmo que `Emitter` |

## format

Formatar bytes, durações, ordinais, algarismos romanos.

```velo
use format
```

| Como usar | O que faz |
|---|---|
| `format.number(n, decimals = 0, locale = "en-US")` | com separadores: `"1,234"`; `"pt-BR"` dá `"1.234"` |
| `format.percent(n, decimals = 0)` | 0.25 como `"25%"` |
| `format.bytes(n)` | `"1.5 MB"` |
| `format.duration(ms)` | `"2m 5s"` |
| `format.ordinal(n)` | `"1st"`, `"2nd"`, em inglês |
| `format.roman(n)` | `"XIV"` |
| `format.value(x, spec)` | um valor com um formato como `".2f"` |
| `format.pad(s, width)` | preenche o lado esquerdo com espaços |
| `format.template(template, ...values)` | coloca os valores nos `{}` de um modelo |

## sort

Algoritmos e ferramentas de ordenação.

```velo
use sort
```

| Como usar | O que faz |
|---|---|
| `sort.quick(xs, key)` | uma lista nova em ordem |
| `sort.by(xs, key, reverse = false)` | em ordem por `key(item)` |
| `sort.reverse(xs)` | do maior para o menor |
| `sort.natural(xs)` | textos com números na ordem que as pessoas esperam: `"a2"` antes de `"a10"` |
| `sort.is_sorted(xs)` | se a lista está em ordem |
| `sort.bubble(xs)` | ordenação por bolha, para estudar: lenta em listas longas |
| `sort.merge(xs)` | ordenação por intercalação, para estudar |

## geometry

Áreas, volumes, distâncias.

```velo
use geometry
```

| Como usar | O que faz |
|---|---|
| `geometry.distance(x1, y1, x2, y2)` | de um ponto a outro |
| `geometry.angle(x1, y1, x2, y2)` | a direção de um ponto a outro, em radianos |
| `geometry.circle_area(radius)` | área de um círculo |
| `geometry.circle_perimeter(radius)` | comprimento em volta de um círculo |
| `geometry.rect_area(width, height)` | área de um retângulo |
| `geometry.triangle_area(base, height)` | área de um triângulo |
| `geometry.heron(a, b, c)` | área de um triângulo a partir dos três lados |
| `geometry.polygon_area(points)` | área de uma forma a partir dos cantos, uma lista de `[x, y]` |
| `geometry.sphere_volume(radius)` | volume de uma esfera |
| `geometry.cylinder_volume(radius, height)` | volume de um cilindro |
| `geometry.cone_volume(radius, height)` | volume de um cone |
| `geometry.point_in_rect(px, py, x, y, width, height)` | se o ponto está dentro do retângulo |

## units

Converter unidades (comprimento, massa, tempo, temperatura, dados).

```velo
use units
```

| Como usar | O que faz |
|---|---|
| `units.convert(value, from, to)` | `units.convert(5, "km", "mi")`, `units.convert(30, "c", "f")` |
| `units.list()` | os nomes das unidades |

## money

Formatos de moeda e contas seguras com dinheiro.

```velo
use money
```

| Como usar | O que faz |
|---|---|
| `money.format(value, currency = "USD", locale = "en-US")` | `"$1,234.50"`; `money.format(10, "BRL", "pt-BR")` para reais |
| `money.round(value)` | com duas casas decimais |
| `money.cents(value)` | o valor em centavos, um número inteiro |
| `money.from_cents(cents)` | centavos de volta para o valor |
| `money.split(total, n)` | divide uma conta em `n` partes sem perder nenhum centavo |
| `money.compound(value, rate, years, n = 12)` | juros compostos: `rate` 0.05 é 5% ao ano, somados `n` vezes por ano |
| `money.percent_of(p, value)` | `p`% do valor |

## storage

Guardar valores pequenos entre uma execução e outra (localStorage na web, ~/.velo no terminal).

```velo
use storage
```

| Como usar | O que faz |
|---|---|
| `storage.get(key, default = nil)` | o valor guardado, ou o valor padrão |
| `storage.set(key, value)` | guarda um valor |
| `storage.remove(key)` | esquece o valor |

## mem

Memória: ver quanto está em uso, liberar agora, objetos reaproveitados, blocos de números, referências fracas.

```velo
use mem
```

| Como usar | O que faz |
|---|---|
| `mem.usage()` | `{heap_used, heap_total, rss, external}`, em megabytes |
| `mem.used()` | só o `heap_used` |
| `mem.collect()` | libera agora a memória sem uso; diz se conseguiu |
| `mem.floats(n, fill = 0)` | um bloco de `n` números com casas decimais |
| `mem.ints(n, fill = 0)` | um bloco de `n` números inteiros de 32 bits |
| `mem.bytes(n, fill = 0)` | um bloco de `n` números de 0 a 255 |
| `mem.pool(make, reset)` | objetos para usar de novo: `.take()`, `.give(x)` |
| `mem.weak(obj)` | uma referência que não mantém o objeto na memória: `.get()`, `.alive()` |
| `mem.weak_map()` | um mapa cujas chaves são objetos que podem ser liberados |
| `mem.on_free(obj, f, info)` | roda `f(info)` algum tempo depois de o objeto ser liberado |
| `mem.size_of(value)` | um tamanho aproximado, em bytes |

## memory

O mesmo que mem.

```velo
use memory
```

## parallel

Programas paralelos: todos os núcleos da CPU (worker threads), memória compartilhada e vários computadores (velo worker).

```velo
use parallel
```

| Como usar | O que faz |
|---|---|
| `parallel.cpus()` | a quantidade de núcleos da CPU |
| `parallel.map(f, items)` | `f(item)` para cada item, em todos os núcleos, com `await` |
| `parallel.ranges(start, end, f, ...args)` | divide os números entre os núcleos: `f(início_da_parte, fim_da_parte, ...args)` |
| `parallel.each(f, ...args)` | roda `f(worker, workers, ...args)` uma vez em cada worker |
| `parallel.pool(n)` | o seu próprio grupo de `n` workers |
| `parallel.floats(n, fill = 0)` | números com casas decimais que todos os workers compartilham |
| `parallel.ints(n, fill = 0)` | números inteiros que todos os workers compartilham |
| `parallel.bytes(n, fill = 0)` | números de 0 a 255 que todos os workers compartilham |
| `parallel.add(a, i, v)` | soma em um item compartilhado sem perder as mudanças dos outros workers |
| `parallel.load(a, i)` | lê um item compartilhado com segurança |
| `parallel.store(a, i, v)` | grava um item compartilhado com segurança |
| `parallel.in_worker()` | se este código roda em um worker |
| `parallel.worker_id()` | o número do worker, ou -1 fora de um |
| `parallel.cluster(addresses, token:)` | usa os núcleos de outros computadores |
