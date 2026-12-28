<!-- translated from docs/post-quantum.md, sha256 eae17d3c4d9ad787 -->

# Criptografía poscuántica

Una computadora cuántica grande podría romper RSA y las curvas elípticas (ECDH, ECDSA, X25519), las matemáticas que están detrás de la mayor parte del cifrado actual. Alguien puede grabar mensajes cifrados ahora y abrirlos más tarde ("cosechar ahora, descifrar después"). Los algoritmos poscuánticos se apoyan en problemas que, hasta donde se sabe, las computadoras cuánticas no resuelven.

VelloScript los tiene en `crypto.pq`, con los estándares que el NIST publicó en 2024:

| Algoritmo | Estándar | Uso |
| --- | --- | --- |
| ML-KEM (Kyber): `ml-kem-512`, `ml-kem-768`, `ml-kem-1024` | FIPS 203 | acordar una clave secreta por un canal abierto |
| X-Wing: `x-wing` (ML-KEM-768 + X25519) | borrador del IETF | lo mismo, seguro aunque se rompa una de las dos mitades; lo usa `seal` |
| ML-DSA (Dilithium): `ml-dsa-44`, `ml-dsa-65`, `ml-dsa-87` | FIPS 204 | firmas digitales |
| SLH-DSA (SPHINCS+): `slh-dsa-128s` ... `slh-dsa-256f` | FIPS 205 | firmas que dependen solo de funciones hash |

Los números son niveles de seguridad: 512/44/128 es el nivel 1, 768/65/192 es el nivel 3 (el que se usa por defecto), 1024/87/256 es el nivel 5. En SLH-DSA, `s` significa firmas pequeñas y `f` significa firmar rápido.

Funciona igual en la terminal, en los ejecutables y en las páginas web, sin instalar nada más.

En las páginas web, `crypto.pq` está en su propio archivo, `velo-pq.mjs` (unos 125 KB), para que las páginas que no lo usan sigan siendo pequeñas. `velo build --web` lo pone junto a `velo.js`, y `velo build --web --precompile` solo lo incluye cuando el programa usa `crypto.pq`. Abre esas páginas desde un servidor web, no desde un archivo en el disco.

## Cifrar para alguien: seal y open

```velo
use crypto

let ana = crypto.pq.seal_keys()          # {algorithm, public, secret}
# Ana comparte ana.public con cualquiera y guarda ana.secret

let box = crypto.pq.seal("meet at 10", ana.public)
print(crypto.pq.open(box, ana.secret))   # meet at 10
```

`seal` usa X-Wing para crear un secreto nuevo y AES-256-GCM para cifrar el texto. Una caja alterada, o la clave equivocada, hace que `open` dé un error.

## Acordar una clave: encapsulate y decapsulate

```velo
use crypto

let bob = crypto.pq.kem_keys()               # ml-kem-768; o kem_keys("ml-kem-1024")
let sent = crypto.pq.encapsulate(bob.public) # {shared, cipher}: envía sent.cipher a Bob
let mine = sent.shared                       # 32 bytes
let his = crypto.pq.decapsulate(sent.cipher, bob.secret)
print(mine == his)                           # true

let msg = crypto.encrypt("hello", mine)      # usa los bytes acordados como clave AES
print(crypto.decrypt(msg, his))
```

## Firmar y verificar

```velo
use crypto

let keys = crypto.pq.sign_keys()                    # ml-dsa-65; o sign_keys("slh-dsa-128s")
let signature = crypto.pq.sign("I agree", keys.secret)
print(crypto.pq.verify("I agree", signature, keys.public))   # true
print(crypto.pq.verify("I agree!", signature, keys.public))  # false
```

## Claves

Las claves son texto: el algoritmo, `public` o `secret`, y los bytes en base64, como `ml-dsa-65:public:MIIB...`. Puedes guardarlas en un archivo o enviarlas tal como están. El algoritmo viaja con la clave, así que `sign`, `verify`, `seal` y `open` saben cuál usar. `crypto.pq.algorithms()` los lista.

Mantén en secreto las claves secretas: quien tenga una puede abrir tus cajas o firmar como tú. Nunca pongas una clave secreta en una página web que otras personas cargan.

| Función | Devuelve |
| --- | --- |
| `crypto.pq.seal_keys()` | claves X-Wing para `seal` y `open` |
| `crypto.pq.seal(text, public)`, `crypto.pq.open(box, secret)` | cifra para una clave pública, y abre |
| `crypto.pq.kem_keys(algorithm)` | claves ML-KEM o X-Wing |
| `crypto.pq.encapsulate(public)`, `crypto.pq.decapsulate(cipher, secret)` | una clave común de 32 bytes |
| `crypto.pq.sign_keys(algorithm)` | claves ML-DSA o SLH-DSA |
| `crypto.pq.sign(message, secret)`, `crypto.pq.verify(message, signature, public)` | una firma, y su verificación |
| `crypto.pq.algorithms()` | los nombres de los algoritmos |

## Créditos

Los algoritmos vienen de [noble-post-quantum](https://github.com/paulmillr/noble-post-quantum) y [noble-ciphers](https://github.com/paulmillr/noble-ciphers), de Paul Miller (licencia MIT), bibliotecas de JavaScript pequeñas que su autor prueba con los vectores de prueba oficiales del NIST. Todavía no han pasado por una auditoría de seguridad independiente. Para sistemas donde el riesgo es muy alto, revísalas también tú. Sus avisos de licencia están en [THIRD-PARTY-NOTICES.md](https://github.com/iagolirapasssos/velo-lang/blob/main/THIRD-PARTY-NOTICES.md).
