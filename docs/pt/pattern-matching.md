<!-- translated from docs/pattern-matching.md, sha256 86f7d08b54891436 -->

# Correspondência de padrões

`match` compara um valor com padrões, de cima para baixo, e roda o primeiro que serve. Pode ser usado como instrução ou como expressão.

```velo
let n = 5
let size = match n {
  0 => "none"
  1 | 2 | 3 => "few"
  4..=9 => "several"
  _ => "many"
}
print(size)
```

## Padrões

| Padrão | Serve para |
|---|---|
| `42`, `"text"`, `true`, `nil` | exatamente aquele valor |
| `1 \| 2 \| 3` | qualquer um deles |
| `1..10`, `1..=10` | um número dentro do intervalo |
| `_` | qualquer coisa |
| `name` | qualquer coisa, e dá um nome a ela |
| `int`, `str`, `float`, `list`, `map`, `bool`, `fn` | um valor daquele tipo |
| `int n`, `str s` | um valor daquele tipo, com um nome |
| `Point`, `Point p` | um objeto de uma classe |
| `[a, b]` | uma lista com exatamente dois itens |
| `[first, ...rest]` | uma lista com pelo menos um item |
| `{name: n}` | um mapa com a chave `name` |
| `Color.Red` | um membro de enum |

## Condições extras

Coloque `if` depois de um padrão para exigir mais uma condição:

```velo
let age = 15
match age {
  n if n < 0 => print("invalid")
  n if n < 18 => print("minor")
  _ => print("adult")
}
```

## Blocos

Use chaves quando um caso precisa de várias linhas. Em uma expressão, a última linha é o valor:

```velo
use log
let result = {ok: true, value: 42}
let message = match result {
  {ok: true, value: v} => "got {v}"
  {error: e} => {
    log.error(e)
    "failed"
  }
  _ => "unknown"
}
print(message)
```
