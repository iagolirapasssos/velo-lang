# Publishing

A program that exists only on your computer is a diary. When it reaches other people, it becomes a tool. This chapter shows the ways: executable, page, phone and library.

## Before you publish

A short list that avoids embarrassment:

1. Does it work on **another** machine, with another person, without you nearby?
2. What happens without the internet? And with an absurd input?
3. Is there a `README` that says what it is, how to install it and how to use it, in that order?
4. Is there a **license**? Without one, legally nobody can use your code. MIT and Apache 2.0 allow almost everything.
5. Is there no secret left in the code?

## An executable

A single file, which runs with a double click on a computer with nothing installed:

```sh
velo build game.velo --exe
```

The result is in `dist/`. You can also build for other systems:

```sh
velo build game.velo --exe --target bun-windows-x64 -o dist/windows
velo build game.velo --exe --target bun-darwin-arm64 -o dist/mac
```

The system may warn that the program comes from an unknown author. To make the warning disappear, you have to sign the file with a certificate, which costs money. The [guide to executables](../executables.html) has the details.

## A page

```sh
velo build app.velo --web -o site
```

The `site` folder is ready for any hosting service. One of the free ones is GitHub Pages:

1. Create a repository and send the folder to it.
2. In Settings, Pages, choose where to publish from.
3. In a minute, the address `https://your-name.github.io/project/` is online.

Pages have an enormous advantage: **whoever uses them installs nothing**, and updating is just sending again.

## On a phone

The command `velo mobile` turns a `ui` app into a project for Android and iPhone:

```sh
velo mobile new
cd myapp
velo mobile add android
velo mobile info --id com.yourname.yourapp --version 1.0.0
velo mobile build android
```

For the stores, the file has to be **signed with your key**. It is your identity: with it, the store knows that the next version is really yours.

```sh
velo mobile key
velo mobile build android --aab
```

Keep a copy of the key and the password in a safe place, outside the project. Whoever loses the key may lose the right to update their own app. The [mobile guide](../mobile.html) explains each store, including how to build without owning a Mac.

## A library

If your code solves something for other programmers, publish it as a library. Then what matters changes:

- **What is `pub` is a promise.** Publish little.
- **Examples are worth more than explanations.** Start the README with five lines that work.
- **Version numbers have meaning.** In `2.4.1`, the last one goes up when a bug is fixed, the middle one when something is added, and the first when something that used to work stops working. Whoever uses it trusts that.

```velo
use semver
print(semver.compare("1.10.0", "1.9.9"), semver.satisfies("1.4.2", "^1.2.0"), semver.satisfies("2.0.0", "^1.2.0"))
```

```out
1 true false
```

## Publishing with a robot

Building by hand is tiring, and tiredness makes mistakes. A service such as GitHub Actions does it by itself, at each change: it tests, builds and publishes.

```yaml
name: Tests
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm install -g velo-lang
      - run: velo test
```

If a test fails, the robot warns you before anyone downloads the broken version. This book is published this way.

## After you publish

Publishing is not the end, it is the beginning. People will use the program in ways you did not foresee, and they will tell you.

- **Be thankful for bug reports.** Someone spent time on your work.
- **Ask for the minimum needed to reproduce it:** what they did, what they expected, what happened.
- **Turn each bug into a test.**
- **Say no kindly.** Not every request fits the project.
- **Tell people what changed** in a news file, written for people, and not for machines.

## Exercises

**1.** Choose a program you made in this book and publish it in one of the ways above. Send the address to a friend and **explain nothing**. Write down where they got stuck.

**2.** Write its README with three parts: what it is (one sentence), how to use it (one example) and what it does not do yet.

**3.** Which version number would come after `1.4.2` in each case? (a) you fixed a calculation error; (b) you added a function; (c) you changed the order of the parameters of a public function.

<details><summary>See the answer</summary>

(a) `1.4.3`. (b) `1.5.0`. (c) `2.0.0`, because it will break for whoever was using it.

</details>

## Summary

- `--exe` for computers, `--web` for pages, `velo mobile` for phones.
- README, license and no secrets.
- The signing key is your identity: keep it well.
- Automate the tests and the publishing.
