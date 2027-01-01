# Security

One day someone will use your program in a way you did not imagine. Sometimes by mistake, sometimes on purpose. This chapter changes the question from "does it work?" to "**what happens if someone tries to break it?**".

## The mindset

Three ideas are worth all the techniques:

1. **Nothing that comes from outside can be trusted.** Fields, files, addresses, answers from other servers.
2. **The least power.** Each part can only do what it needs. A program that reads reports does not need to delete files.
3. **Layers.** Every defense fails one day. Have another one behind it.

## Checking the input

Say what is **allowed**, and refuse the rest. Listing what is forbidden never ends:

```velo
use regex
fn file_name(s) {
  if s is str and regex.test(r"^[\w-]{1,40}\.(txt|csv)$", s) { return s }
  throw Error("name not allowed")
}
for s in ["notes.txt", "../../passwords.txt", "a.exe", ""] {
  try { print("accepted:", file_name(s)) } catch e { print("refused:", repr(s)) }
}
```

```out
accepted: notes.txt
refused: "../../passwords.txt"
refused: "a.exe"
refused: ""
```

`../../passwords.txt` is an old trick: climbing folders up to a file that should not be read.

## Data that becomes code

The most common family of attacks happens when someone's **data** is mixed with your **code**. We have already seen XSS in chapter 41. The same happens with databases:

```velo
fn wrong_query(name) = "SELECT * FROM students WHERE name = '{name}'"
print(wrong_query("Ana"))
print(wrong_query("x' OR '1'='1"))
```

```out
SELECT * FROM students WHERE name = 'Ana'
SELECT * FROM students WHERE name = 'x' OR '1'='1'
```

The second query returns all the students. The visitor wrote a piece of your program. The cure is always the same: **keep data and code apart**. Databases accept `WHERE name = ?` and receive the value separately. Pages use `escape_html` or `dom.text`. And system commands receive lists of arguments, not a text glued together.

## Scrambling is not protecting

Caesar's cipher, from chapter 10, has 26 keys. A computer tries them all before you blink. And it does not even need to: the most common letter in English is E.

```velo
fn encipher(t, k) = t.chars().map(c => c in "a"..="z" ? chr((ord(c) - 97 + k + 26) % 26 + 97) : c).join("")
let secret = encipher("the key to the house is in the blue box behind the green tree", 11)
print(secret)

fn break_it(t) {
  var how_many = {}
  for c in t { if c != " " { how_many[c] = (how_many[c] ?? 0) + 1 } }
  let most_common = max(keys(how_many), key: c => how_many[c])
  return encipher(t, ord("e") - ord(most_common))
}
print(break_it(secret))
```

```out
esp vpj ez esp szfdp td ty esp mwfp mzi mpstyo esp rcppy ecpp
the key to the house is in the blue box behind the green tree
```

The lesson, which every professional repeats: **never invent your own cryptography**. Use the one that thousands of specialists have tried to break and could not.

## Real cryptography

```velo live
use crypto

let box = crypto.encrypt("The treasure is under the mango tree", "a long phrase only I know")
print("stored:", box[0:44] + "...")
print("opened:", crypto.decrypt(box, "a long phrase only I know"))
try { crypto.decrypt(box, "a guess") } catch e { print("wrong key: it does not open") }
```

Run it twice and see: the same message makes different boxes. Whoever intercepts it does not even discover that you repeated the message. And if someone changes a single character, the box does not open.

Now the whole secret is in the **key**. A perfect padlock with its key under the doormat protects nothing.

## Passwords

Never store passwords. Not even encrypted. Store a **fingerprint** that is slow to calculate and that cannot be reversed:

```velo term live
use crypto
let stored = crypto.hash_password("correct horse battery staple")
print(stored[0:40] + "...")
print(crypto.verify_password("correct horse battery staple", stored))
print(crypto.verify_password("123456", stored))
```

Why slow? Someone who logs in once does not notice a tenth of a second. Someone who wants to try a billion passwords gives up.

An ordinary fingerprint, such as SHA-256, is great for knowing whether a file has changed, but too fast for passwords:

```velo
use crypto
print(crypto.sha256("contract version 1")[0:24])
print(crypto.sha256("contract version 2")[0:24])
```

```out
2f95bbd1f9900b83d043a30b
cbc0da36acc5fe6a1d1454f0
```

One character different, and everything changes.

### Which password is strong?

What counts is the number of possibilities, and not the presence of symbols:

```velo
fn years(possibilities) = possibilities / 1e10 / 3600 / 24 / 365
print("8 lowercase letters: {years(26.0 ** 8) * 365 * 24 * 3600:.0f} seconds")
print("8 with symbols:      {years(95.0 ** 8) * 365:.0f} days")
print("4 random words:      {years(7776.0 ** 4) * 365:.1f} days")
print("6 random words:      {years(7776.0 ** 6):.0f} years")
```

```out
8 lowercase letters: 21 seconds
8 with symbols:      8 days
4 random words:      4.2 days
6 random words:      701021 years
```

The calculation supposes ten billion tries per second. Length beats strangeness. And use a different password in each place, with a password manager.

## Secrets outside the code

```velo static
use env
let key = env.get("API_KEY") ?? panic("Set API_KEY before running")
```

A key written in the code ends up in the repository, and robots scour public repositories looking for them, minutes after publication. If that happens, deleting it is not enough: the history keeps it. **Change the key.**

And everything on a page is public. There is no such thing as a secret in code that runs in other people's browsers.

## Predictable chance

`random` is for games. It follows a calculation, and whoever discovers the calculation predicts the next number. For secrets, use the system's randomness:

```velo live
use crypto
print(crypto.token(16))
```

## People

Most break-ins do not break any code. Someone receives an urgent message and hands over the password. Design your programs for tired and distracted people: clear warnings, steps that can be undone and nothing that forces them to switch off the protection in order to work.

And respect whoever uses it. Do not ask for what you do not need, say what you store and why, and delete it when they ask. Data you do not have cannot leak.

## A list for before you publish

- [ ] Every input is checked on the server, and not only on the screen.
- [ ] Text from outside never becomes HTML, a query or a command.
- [ ] Passwords with `hash_password`, secrets outside the code.
- [ ] A connection with `https`.
- [ ] A limit on login attempts.
- [ ] Error messages do not reveal internal details.
- [ ] The libraries are up to date.
- [ ] There is a backup, and someone has already tested restoring it.

## Exercises

**1.** What is wrong with showing "wrong password for ana@example.com"?

<details><summary>See the answer</summary>

The message confirms that this address has an account. An attacker discovers valid addresses by trying. Better: "wrong e-mail or password".

</details>

**2.** Write a generator of secret phrases with five words from a list, using secure randomness.

<details><summary>See the answer</summary>

```velo live
use crypto
let words = ["window", "wind", "drum", "cashew", "bridge", "lighthouse", "firewood", "tiger", "cloud", "nail", "bell", "sand", "button", "trail", "coral", "corn"]
print([words[b % len(words)] for b in crypto.random_bytes(5)].join(" "))
```

With only 16 words there are a little over a million phrases. The real lists have 7,776.

</details>

**3.** A shop receives from the browser the order `{product: 7, price: 1.00}`. What is the problem?

<details><summary>See the answer</summary>

The buyer can change the price before sending it. The browser should send **the product and the quantity**, and the server looks up the price. Nothing that is worth money is decided on the outside.

</details>

## Summary

- Be suspicious of the input, give the least power, have layers.
- Never mix data with code.
- Do not invent cryptography. Passwords become slow fingerprints.
- Secrets outside the code, and the least possible data about people.
