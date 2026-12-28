<!-- translated from docs/post-quantum.md, sha256 eae17d3c4d9ad787 -->

# Criptografia pós-quântica

Um computador quântico grande poderia quebrar o RSA e as curvas elípticas (ECDH, ECDSA, X25519), a matemática por trás da maior parte da criptografia de hoje. Alguém pode gravar mensagens criptografadas agora e abri-las mais tarde ("colher agora, decifrar depois"). Os algoritmos pós-quânticos se apoiam em problemas que, até onde se sabe, os computadores quânticos não resolvem.

A VelloScript traz esses algoritmos em `crypto.pq`, com os padrões que o NIST publicou em 2024:

| Algoritmo | Padrão | Uso |
| --- | --- | --- |
| ML-KEM (Kyber): `ml-kem-512`, `ml-kem-768`, `ml-kem-1024` | FIPS 203 | combinar uma chave secreta por um canal aberto |
| X-Wing: `x-wing` (ML-KEM-768 + X25519) | rascunho do IETF | o mesmo, seguro mesmo se uma das metades for quebrada; usado por `seal` |
| ML-DSA (Dilithium): `ml-dsa-44`, `ml-dsa-65`, `ml-dsa-87` | FIPS 204 | assinaturas digitais |
| SLH-DSA (SPHINCS+): `slh-dsa-128s` ... `slh-dsa-256f` | FIPS 205 | assinaturas que dependem só de funções de hash |

Os números são níveis de segurança: 512/44/128 é o nível 1, 768/65/192 é o nível 3 (o padrão), 1024/87/256 é o nível 5. No SLH-DSA, `s` quer dizer assinaturas pequenas e `f` quer dizer assinar rápido.

Funciona igual no terminal, nos executáveis e nas páginas web, sem instalar mais nada.

Nas páginas web, `crypto.pq` fica em um arquivo próprio, `velo-pq.mjs` (cerca de 125 KB), para as páginas que não o usam continuarem pequenas. `velo build --web` coloca esse arquivo ao lado de `velo.js`, e `velo build --web --precompile` só o inclui quando o programa usa `crypto.pq`. Abra essas páginas por um servidor web, não por um arquivo no disco.

## Criptografar para alguém: seal e open

```velo
use crypto

let ana = crypto.pq.seal_keys()          # {algorithm, public, secret}
# Ana passa ana.public para qualquer pessoa e guarda ana.secret

let box = crypto.pq.seal("meet at 10", ana.public)
print(crypto.pq.open(box, ana.secret))   # meet at 10
```

`seal` usa o X-Wing para criar um segredo novo e o AES-256-GCM para criptografar o texto. Uma caixa alterada, ou a chave errada, faz `open` dar erro.

## Combinar uma chave: encapsulate e decapsulate

```velo
use crypto

let bob = crypto.pq.kem_keys()               # ml-kem-768; ou kem_keys("ml-kem-1024")
let sent = crypto.pq.encapsulate(bob.public) # {shared, cipher}: mande sent.cipher para Bob
let mine = sent.shared                       # 32 bytes
let his = crypto.pq.decapsulate(sent.cipher, bob.secret)
print(mine == his)                           # true

let msg = crypto.encrypt("hello", mine)      # usa os bytes combinados como chave AES
print(crypto.decrypt(msg, his))
```

## Assinar e conferir

```velo
use crypto

let keys = crypto.pq.sign_keys()                    # ml-dsa-65; ou sign_keys("slh-dsa-128s")
let signature = crypto.pq.sign("I agree", keys.secret)
print(crypto.pq.verify("I agree", signature, keys.public))   # true
print(crypto.pq.verify("I agree!", signature, keys.public))  # false
```

## Chaves

As chaves são texto: o algoritmo, `public` ou `secret`, e os bytes em base64, como `ml-dsa-65:public:MIIB...`. Você pode guardá-las em um arquivo ou enviá-las como estão. O algoritmo vai junto com a chave, então `sign`, `verify`, `seal` e `open` sabem qual usar. `crypto.pq.algorithms()` lista todos.

Mantenha em segredo as chaves secretas: quem tiver uma pode abrir as suas caixas ou assinar como você. Nunca coloque uma chave secreta em uma página web que outras pessoas carregam.

| Função | Devolve |
| --- | --- |
| `crypto.pq.seal_keys()` | chaves X-Wing para `seal` e `open` |
| `crypto.pq.seal(text, public)`, `crypto.pq.open(box, secret)` | criptografa para uma chave pública, e abre |
| `crypto.pq.kem_keys(algorithm)` | chaves ML-KEM ou X-Wing |
| `crypto.pq.encapsulate(public)`, `crypto.pq.decapsulate(cipher, secret)` | uma chave comum de 32 bytes |
| `crypto.pq.sign_keys(algorithm)` | chaves ML-DSA ou SLH-DSA |
| `crypto.pq.sign(message, secret)`, `crypto.pq.verify(message, signature, public)` | uma assinatura, e a conferência dela |
| `crypto.pq.algorithms()` | os nomes dos algoritmos |

## Créditos

Os algoritmos vêm de [noble-post-quantum](https://github.com/paulmillr/noble-post-quantum) e [noble-ciphers](https://github.com/paulmillr/noble-ciphers), de Paul Miller (licença MIT), bibliotecas JavaScript pequenas que o autor testa com os vetores de teste oficiais do NIST. Elas ainda não passaram por uma auditoria de segurança independente. Para sistemas em que o risco é muito alto, revise-as também você mesmo. Os avisos de licença delas estão em [THIRD-PARTY-NOTICES.md](https://github.com/iagolirapasssos/velo-lang/blob/main/THIRD-PARTY-NOTICES.md).
