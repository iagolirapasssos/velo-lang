<!-- translated from docs/memory.md, sha256 d947bfb1582d52d1 -->

# Memória

Esta página explica onde um programa VelloScript guarda os valores, como a memória é liberada para você, e como cuidar da memória por conta própria quando um programa precisa.

## A resposta curta

A VelloScript libera a memória automaticamente. Você cria valores, usa, e quando nada no programa alcança mais um valor, a memória dele é devolvida. Você nunca escreve `free` nem `delete`, e os erros que vêm com eles (liberar duas vezes, usar memória já liberada, esquecer de liberar) não acontecem em código VelloScript.

Quando você precisa de mais controle, o módulo `mem` mostra quanta memória está em uso, libera na hora, reaproveita objetos e guarda números em blocos compactos. Para controle manual completo, escreva aquela parte em C++.

## Como funciona

### Onde ficam os valores

| Tipo de valor | Onde fica |
|---|---|
| Números, `true`/`false`, `nil` | dentro da própria variável: copiar a variável copia o valor |
| Texto | em memória cuidada pelo motor; um texto nunca muda, então as cópias podem dividi-lo |
| Listas, mapas, conjuntos, objetos das suas classes, funções | em uma área comum chamada heap; a variável guarda uma referência a eles |

Uma referência é como um endereço. Duas variáveis podem apontar para a mesma lista:

```velo
let a = [1, 2, 3]
let b = a          # b aponta para a mesma lista, nada é copiado
b.append(4)
print(a)           # [1, 2, 3, 4]
let c = a.copy()   # uma cópia de verdade, com a sua própria memória
```

### Coleta de lixo

A VelloScript compila para JavaScript, então quem cuida da memória é o motor JavaScript que roda o programa: V8 no Node.js e no Chrome, JavaScriptCore no executável da VelloScript (Bun) e no Safari. Os dois usam um coletor de lixo:

1. De tempos em tempos, o coletor parte dos valores que o programa alcança direto: as variáveis globais, as variáveis das funções em execução e os valores para onde elas apontam.
2. Ele segue cada referência e marca o que encontra.
3. Tudo o que não foi marcado não pode mais ser usado, então a memória é liberada.

A maioria dos valores vive muito pouco tempo. O coletor olha os valores novos com frequência e com pouco custo, e os antigos raramente. Por isso, criar muitos valores pequenos e temporários costuma ser rápido.

Um valor continua vivo enquanto algo o alcança. Uma lista que se refere a ela mesma, ou dois objetos que se referem um ao outro, também são liberados quando nada de fora os alcança.

### O que mantém memória viva por engano

O coletor só libera o que não pode ser alcançado. A memória cresce quando um programa guarda referências de que não precisa mais:

| Causa | Solução |
|---|---|
| Uma lista ou um mapa global que só cresce (um cache, um registro) | tire os itens antigos, ou limite o tamanho |
| Um evento ou cronômetro que nunca é parado | pare-o quando o trabalho acabar |
| Uma função (closure) que segura um valor grande que não usa mais | dê `nil` a essa variável |
| Um cache com objetos como chaves | use `mem.weak_map()` (abaixo) |

## Cuidar da memória por conta própria

### Ver quanto está em uso

```velo
use mem
let m = mem.usage()
print("heap: {m.heap_used:.1f} MB of {m.heap_total:.1f} MB")
print("whole program: {m.rss:.1f} MB")
```

| Campo | Significado |
|---|---|
| `heap_used` | megabytes de valores em uso |
| `heap_total` | megabytes que o motor reservou para valores |
| `rss` | megabytes que o programa inteiro ocupa no computador |
| `external` | megabytes fora do heap (arquivos lidos para a memória, blocos de números) |

`mem.used()` devolve só o `heap_used`. Os campos que não podem ser medidos onde o programa roda são `nil` (no navegador, `rss` e `external` são sempre `nil`). Os números mudam entre o Node.js e o executável da VelloScript, porque cada motor conta do seu jeito.

### Liberar memória agora

Solte a última referência com `nil` e peça ao motor para coletar:

```velo
use mem
var big = [i for i in 0..2000000]
print("before: {mem.used():.1f} MB")
big = nil              # agora nada alcança a lista
mem.collect()          # libera agora em vez de depois
print("after: {mem.used():.1f} MB")
```

`mem.collect()` devolve `true` quando conseguiu rodar o coletor (no terminal e no executável da VelloScript) e `false` onde não consegue (no navegador). O coletor roda sozinho de qualquer forma. Chame `collect` quando você quer a memória de volta em um momento certo, por exemplo entre dois passos grandes de um trabalho com dados, ou antes de medir.

### Reaproveitar objetos com um pool

Programas que criam e descartam milhares de objetos por segundo, como jogos e simulações, podem guardá-los e usá-los de novo:

```velo
use mem

let bullets = mem.pool(fn() => {x: 0.0, y: 0.0, alive: false}, fn(b) { b.alive = false })

let b = bullets.take()   # uma bala antiga se houver uma livre, senão uma nova
b.x = 10.0
b.alive = true
bullets.give(b)          # volta para o pool: a função de limpeza roda
print(bullets.made, bullets.free)   # 1 1
```

| Membro do pool | Uso |
|---|---|
| `take()` | pega um objeto |
| `give(x)` | devolve o objeto; a função de limpeza, se houver, o limpa |
| `made` | quantos objetos o pool criou |
| `free` | quantos esperam para ser usados de novo |
| `clear()` | esquece os objetos livres, para o coletor poder levá-los |

### Blocos compactos de números

Uma lista da VelloScript guarda qualquer valor, então cada item ocupa um espaço a mais. Para muitos números, use um bloco de tamanho fixo. Os itens ficam lado a lado na memória, como um vetor em C:

```velo
use mem
let samples = mem.floats(1000000)   # 1 milhão de números decimais: 8 MB
let counts = mem.ints(256)          # números inteiros (32 bits)
let image = mem.bytes(640 * 480 * 4)  # bytes de 0 a 255
samples[0] = 3.5
counts[7] += 1
print(len(samples), samples[0], counts[7])
```

| Bloco | Cada item | Valores |
|---|---|---|
| `mem.floats(n)` | 8 bytes | qualquer número |
| `mem.ints(n)` | 4 bytes | números inteiros de -2.147.483.648 a 2.147.483.647 |
| `mem.bytes(n)` | 1 byte | números inteiros de 0 a 255 |

Um bloco tem tamanho fixo: ele não cresce. Os dois argumentos são números: `mem.floats(n, fill)` preenche todos os itens com `fill`.

### Referências que não mantêm objetos vivos

Uma referência comum mantém o objeto na memória. Uma referência fraca não:

```velo
use mem
class Picture { name: str = "" }

let pic = Picture("sunset")
let ref = mem.weak(pic)
print(ref.alive())       # true enquanto outra coisa alcança pic
print(ref.get().name)    # o objeto, ou nil depois de liberado
```

`mem.weak_map()` cria um mapa cujas chaves são objetos presos de forma fraca: quando um objeto usado como chave é liberado em outro lugar, a entrada dele também some. É a ferramenta certa para um cache de dados extras sobre objetos:

```velo
use mem
let thumbnails = mem.weak_map()
class Photo { file: str = "" }
let p = Photo("a.jpg")
thumbnails.set(p, "small-a.jpg")
print(thumbnails.get(p))
```

`mem.on_free(obj, f, info)` chama `f(info)` algum tempo depois de `obj` ser liberado. Use só para limpezas que podem esperar, como uma linha de registro: quem decide a hora é o motor, e ele pode não chamar antes de o programa terminar.

### Medir o tamanho de um valor

`mem.size_of(value)` devolve quantos bytes um valor ocupa quando escrito como JSON. É uma medida aproximada para comparar dados, não o tamanho exato na memória.

### Memória totalmente manual com C++

Quando uma parte do programa precisa decidir exatamente quando a memória é tomada e devolvida, escreva essa parte em C++ com `extern cpp`. Ali quem reserva e libera é você:

```velo
let n = 1000000
let total = extern cpp(n) {
  double* data = new double[n];          // toma a memória
  for (long long i = 0; i < n; i++) data[i] = i * 0.5;
  double s = 0;
  for (long long i = 0; i < n; i++) s += data[i];
  delete[] data;                          // devolve a memória
  cout << s;
}
print(total)
```

A parte em C++ roda como um programa próprio, então a memória dela é separada da memória da VelloScript e é toda devolvida quando ela termina. Em C++ você pode cometer todos os erros de que a VelloScript protege você. Prefira `std::vector` e `std::unique_ptr`, que liberam a memória por você. Veja [Usar bibliotecas de outras linguagens](libraries.html#c).

## Dicas

- Não se preocupe com memória até um programa precisar. Meça primeiro com `mem.usage()`.
- Muitos dados: leia e trate em partes, em vez de carregar tudo de uma vez.
- Programas que ficam muito tempo rodando (servidores, robôs): confira se as listas e os mapas usados como cache param de crescer.
- Muitos números: use `mem.floats` ou `mem.ints`.
- Jogos: use `mem.pool` para objetos criados a cada quadro.
