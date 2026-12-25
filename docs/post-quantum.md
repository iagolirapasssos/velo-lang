# Post-quantum cryptography

A large quantum computer could break RSA and elliptic curves (ECDH, ECDSA, X25519), the math behind most encryption today. Someone can record encrypted messages now and open them later ("harvest now, decrypt later"). Post-quantum algorithms are built on problems that quantum computers are not known to solve.

VelloScript has them in `crypto.pq`, with the standards that NIST published in 2024:

| Algorithm | Standard | Use |
| --- | --- | --- |
| ML-KEM (Kyber): `ml-kem-512`, `ml-kem-768`, `ml-kem-1024` | FIPS 203 | agree on a secret key over an open channel |
| X-Wing: `x-wing` (ML-KEM-768 + X25519) | IETF draft | the same, safe if either half is broken; used by `seal` |
| ML-DSA (Dilithium): `ml-dsa-44`, `ml-dsa-65`, `ml-dsa-87` | FIPS 204 | digital signatures |
| SLH-DSA (SPHINCS+): `slh-dsa-128s` ... `slh-dsa-256f` | FIPS 205 | signatures that rely only on hash functions |

The numbers are security levels: 512/44/128 is level 1, 768/65/192 is level 3 (the default), 1024/87/256 is level 5. For SLH-DSA, `s` means small signatures and `f` means fast signing.

It works the same in the terminal, in executables and in web pages, with no extra install.

In web pages, `crypto.pq` lives in its own file, `velo-pq.mjs` (about 125 KB), so pages that do not use it stay small. `velo build --web` puts it next to `velo.js`, and `velo build --web --precompile` adds it only when the program uses `crypto.pq`. Open such pages from a web server, not from a file on disk.

## Encrypt for someone: seal and open

```velo
use crypto

let ana = crypto.pq.seal_keys()          # {algorithm, public, secret}
# Ana shares ana.public with anyone and keeps ana.secret

let box = crypto.pq.seal("meet at 10", ana.public)
print(crypto.pq.open(box, ana.secret))   # meet at 10
```

`seal` uses X-Wing to make a fresh secret and AES-256-GCM to encrypt the text. A changed box, or the wrong key, makes `open` throw an error.

## Agree on a key: encapsulate and decapsulate

```velo
use crypto

let bob = crypto.pq.kem_keys()               # ml-kem-768; or kem_keys("ml-kem-1024")
let sent = crypto.pq.encapsulate(bob.public) # {shared, cipher}: send sent.cipher to Bob
let mine = sent.shared                       # 32 bytes
let his = crypto.pq.decapsulate(sent.cipher, bob.secret)
print(mine == his)                           # true

let msg = crypto.encrypt("hello", mine)      # use the shared bytes as an AES key
print(crypto.decrypt(msg, his))
```

## Sign and verify

```velo
use crypto

let keys = crypto.pq.sign_keys()                    # ml-dsa-65; or sign_keys("slh-dsa-128s")
let signature = crypto.pq.sign("I agree", keys.secret)
print(crypto.pq.verify("I agree", signature, keys.public))   # true
print(crypto.pq.verify("I agree!", signature, keys.public))  # false
```

## Keys

Keys are text: the algorithm, `public` or `secret`, and the bytes in base64, such as `ml-dsa-65:public:MIIB...`. You can save them in a file or send them as they are. The algorithm travels with the key, so `sign`, `verify`, `seal` and `open` know which one to use. `crypto.pq.algorithms()` lists them.

Keep secret keys secret: anyone who has one can open your boxes or sign as you. Never put a secret key in a web page that other people load.

| Function | Gives |
| --- | --- |
| `crypto.pq.seal_keys()` | X-Wing keys for `seal` and `open` |
| `crypto.pq.seal(text, public)`, `crypto.pq.open(box, secret)` | encrypt for a public key, and open |
| `crypto.pq.kem_keys(algorithm)` | ML-KEM or X-Wing keys |
| `crypto.pq.encapsulate(public)`, `crypto.pq.decapsulate(cipher, secret)` | a shared 32-byte key |
| `crypto.pq.sign_keys(algorithm)` | ML-DSA or SLH-DSA keys |
| `crypto.pq.sign(message, secret)`, `crypto.pq.verify(message, signature, public)` | a signature, and its check |
| `crypto.pq.algorithms()` | the algorithm names |

## Credits

The algorithms come from [noble-post-quantum](https://github.com/paulmillr/noble-post-quantum) and [noble-ciphers](https://github.com/paulmillr/noble-ciphers) by Paul Miller (MIT License), small JavaScript libraries that their author tests against the official NIST test vectors. They have not had an independent security audit yet, so for very high-stakes systems, also review them yourself. Their notices are in [THIRD-PARTY-NOTICES.md](https://github.com/iagolirapasssos/velo-lang/blob/main/THIRD-PARTY-NOTICES.md).
