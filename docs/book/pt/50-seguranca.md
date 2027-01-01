# Segurança

Um dia alguém vai usar o seu programa de um jeito que você não imaginou. Às vezes por engano, às vezes de propósito. Este capítulo muda a pergunta de "funciona?" para "**o que acontece se alguém tentar quebrar?**".

## A mentalidade

Três ideias valem por todas as técnicas:

1. **Nada que vem de fora é confiável.** Campos, arquivos, endereços, respostas de outros servidores.
2. **O mínimo de poder.** Cada parte só pode fazer o que precisa. Um programa que lê relatórios não precisa apagar arquivos.
3. **Camadas.** Toda defesa falha um dia. Tenha outra atrás dela.

## Conferir a entrada

Diga o que é **permitido**, e recuse o resto. Listar o proibido nunca termina:

```velo
use regex
fn nome_de_arquivo(s) {
  if s is str and regex.test(r"^[\w-]{1,40}\.(txt|csv)$", s) { return s }
  throw Error("nome não permitido")
}
for s in ["notas.txt", "../../senhas.txt", "a.exe", ""] {
  try { print("aceito:", nome_de_arquivo(s)) } catch e { print("recusado:", repr(s)) }
}
```

```out
aceito: notas.txt
recusado: "../../senhas.txt"
recusado: "a.exe"
recusado: ""
```

`../../senhas.txt` é um truque antigo: subir pastas até um arquivo que não deveria ser lido.

## Dados que viram código

A família de ataques mais comum acontece quando **dados** de alguém são misturados com **código** seu. Já vimos o XSS no capítulo 41. O mesmo acontece com bancos de dados:

```velo
fn consulta_errada(nome) = "SELECT * FROM alunos WHERE nome = '{nome}'"
print(consulta_errada("Ana"))
print(consulta_errada("x' OR '1'='1"))
```

```out
SELECT * FROM alunos WHERE nome = 'Ana'
SELECT * FROM alunos WHERE nome = 'x' OR '1'='1'
```

A segunda consulta devolve todos os alunos. O visitante escreveu um pedaço do seu programa. A cura é sempre a mesma: **mantenha dados e código separados**. Bancos de dados aceitam `WHERE nome = ?` e recebem o valor à parte. Páginas usam `escape_html` ou `dom.text`. E comandos do sistema recebem listas de argumentos, e não um texto montado.

## Embaralhar não é proteger

A cifra de César, do capítulo 10, tem 26 chaves. Um computador testa todas antes de você piscar. E nem precisa testar: a letra mais comum em português é o A.

```velo
fn cifrar(t, k) = t.chars().map(c => c in "a"..="z" ? chr((ord(c) - 97 + k + 26) % 26 + 97) : c).join("")
let segredo = cifrar("a chave da casa esta na caixa azul atras da planta", 11)
print(segredo)

fn quebrar(t) {
  var quantos = {}
  for c in t { if c != " " { quantos[c] = (quantos[c] ?? 0) + 1 } }
  let mais_comum = max(keys(quantos), key: c => quantos[c])
  return cifrar(t, ord("a") - ord(mais_comum))
}
print(quebrar(segredo))
```

```out
l nslgp ol nldl pdel yl nltil lkfw lecld ol awlyel
a chave da casa esta na caixa azul atras da planta
```

A lição, que todo profissional repete: **nunca invente a sua própria criptografia**. Use a que milhares de especialistas tentaram quebrar e não conseguiram.

## Criptografia de verdade

```velo live
use crypto

let caixa = crypto.encrypt("O tesouro está sob a mangueira", "frase longa que só eu sei")
print("guardado:", caixa[0:44] + "...")
print("aberto:  ", crypto.decrypt(caixa, "frase longa que só eu sei"))
try { crypto.decrypt(caixa, "chute") } catch e { print("chave errada: não abre") }
```

Rode duas vezes e veja: a mesma mensagem gera caixas diferentes. Quem intercepta não descobre nem que você repetiu a mensagem. E, se alguém alterar um só caractere, a caixa não abre.

Agora todo o segredo está na **chave**. Um cadeado perfeito com a chave embaixo do tapete não protege nada.

## Senhas

Nunca guarde senhas. Nem criptografadas. Guarde uma **impressão digital** lenta de calcular, da qual não dá para voltar:

```velo term live
use crypto
let guardado = crypto.hash_password("cavalo bateria grampo correto")
print(guardado[0:40] + "...")
print(crypto.verify_password("cavalo bateria grampo correto", guardado))
print(crypto.verify_password("123456", guardado))
```

Por que lenta? Quem entra uma vez não percebe um décimo de segundo. Quem quer testar um bilhão de senhas desiste.

Uma impressão digital comum, como a SHA-256, é ótima para saber se um arquivo mudou, mas rápida demais para senhas:

```velo
use crypto
print(crypto.sha256("contrato versão 1")[0:24])
print(crypto.sha256("contrato versão 2")[0:24])
```

```out
29db75f161ed028ade5a7421
8841eeab51093b2b9fd27f87
```

Uma letra diferente, e tudo muda.

### Que senha é forte?

O que conta é o número de possibilidades, e não a presença de símbolos:

```velo
fn anos(possibilidades) = possibilidades / 1e10 / 3600 / 24 / 365
print("8 letras minúsculas:     {anos(26.0 ** 8) * 365 * 24 * 3600:.0f} segundos")
print("8 com símbolos:          {anos(95.0 ** 8) * 365:.0f} dias")
print("4 palavras sorteadas:    {anos(7776.0 ** 4) * 365:.1f} dias")
print("6 palavras sorteadas:    {anos(7776.0 ** 6):.0f} anos")
```

```out
8 letras minúsculas:     21 segundos
8 com símbolos:          8 dias
4 palavras sorteadas:    4.2 dias
6 palavras sorteadas:    701021 anos
```

A conta supõe dez bilhões de tentativas por segundo. Comprimento vence esquisitice. E use uma senha diferente em cada lugar, com um gerenciador.

## Segredos fora do código

```velo static
use env
let chave = env.get("CHAVE_API") ?? panic("Defina CHAVE_API antes de rodar")
```

Uma chave escrita no código vai parar no repositório, e robôs vasculham repositórios públicos à procura delas, minutos depois da publicação. Se isso acontecer, apagar não basta: o histórico guarda. **Troque a chave.**

E tudo o que está em uma página é público. Não existe segredo em código que roda no navegador dos outros.

## Acaso previsível

`random` serve para jogos. Ele segue uma conta, e quem descobre a conta prevê o próximo número. Para segredos, use o acaso do sistema:

```velo live
use crypto
print(crypto.token(16))
```

## Pessoas

A maioria das invasões não quebra nenhum código. Alguém recebe uma mensagem urgente e entrega a senha. Desenhe os seus programas para gente cansada e distraída: avisos claros, passos que se desfazem e nada que obrigue a desligar a proteção para trabalhar.

E respeite quem usa. Não peça o que não precisa, diga o que guarda e por quê, e apague quando pedirem. O dado que você não tem não pode vazar.

## Uma lista para antes de publicar

- [ ] Toda entrada é conferida no servidor, e não só na tela.
- [ ] Texto de fora nunca vira HTML, consulta ou comando.
- [ ] Senhas com `hash_password`, segredos fora do código.
- [ ] Conexão com `https`.
- [ ] Limite de tentativas de entrada.
- [ ] Mensagens de erro não contam detalhes internos.
- [ ] As bibliotecas estão atualizadas.
- [ ] Existe cópia de segurança, e alguém já testou restaurá-la.

## Exercícios

**1.** O que há de errado em mostrar "senha incorreta para ana@exemplo.com"?

<details><summary>Ver resposta</summary>

A mensagem confirma que esse endereço tem conta. Quem ataca descobre endereços válidos testando. Melhor: "e-mail ou senha incorretos".

</details>

**2.** Escreva um gerador de frases secretas com cinco palavras de uma lista, usando o acaso seguro.

<details><summary>Ver resposta</summary>

```velo live
use crypto
let palavras = ["janela", "vento", "tambor", "caju", "ponte", "farol", "lenha", "tigre", "nuvem", "prego", "sino", "areia", "botão", "trilha", "coral", "milho"]
print([palavras[b % len(palavras)] for b in crypto.random_bytes(5)].join(" "))
```

Com só 16 palavras há pouco mais de um milhão de frases. As listas de verdade têm 7.776.

</details>

**3.** Uma loja recebe do navegador o pedido `{produto: 7, preco: 1.00}`. Qual é o problema?

<details><summary>Ver resposta</summary>

Quem compra pode mudar o preço antes de enviar. O navegador deve mandar **o produto e a quantidade**, e o servidor procura o preço. Nada que vale dinheiro é decidido do lado de fora.

</details>

## Resumo

- Desconfie da entrada, dê o mínimo de poder, tenha camadas.
- Nunca misture dados com código.
- Não invente criptografia. Senhas viram impressões digitais lentas.
- Segredos fora do código, e o mínimo de dados sobre as pessoas.
