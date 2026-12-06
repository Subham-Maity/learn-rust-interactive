<div align="center">

<img src="assets/logo.svg" alt="Rust Mastery Logo" width="112" />

# Rust Mastery

### Stop reading 500-page Rust docs and still losing fights with the borrow checker. Break code, guess what happens before hitting Run, and ship real Rust.

## [Start Learning Live -> learn-rust-interactive.vercel.app](https://learn-rust-interactive.vercel.app)

<img src="assets/cover.jpg" alt="Rust Mastery - Learn Rust by fighting the compiler" width="880" />

<br/>

Most Rust tutorials give you `println!("Hello, world!")`, pat you on the back, and jump straight to `Pin<Box<dyn Future>>`.<br/>
**Rust Mastery** is a free interactive course built for developers from **any language**. Read short lessons, fight real `rustc` errors in your browser, run `cargo` on your machine, and build two real projects: **`taskctl`** and **`kvnode`**.

[![Open Live Site](https://img.shields.io/badge/live-learn--rust--interactive.vercel.app-ff7a33?logo=vercel)](https://learn-rust-interactive.vercel.app)
![Rust Edition 2024](https://img.shields.io/badge/rust-edition%202024-e0b04c?logo=rust)
![Projects: taskctl & kvnode](https://img.shields.io/badge/projects-taskctl%20%2B%20kvnode-46cdb0)
![Zero Login](https://img.shields.io/badge/saves-100%25%20local%20JSON-86a8e7)

[**Start Live**](https://learn-rust-interactive.vercel.app) ·
[**How It Works**](#how-it-helps-you-actually-learn-rust) ·
[**Screenshots**](#see-it-in-action) ·
[**What You Build**](#what-you-learn-and-build) ·
[**Run Locally**](#run-it-locally) ·
[**Author**](#author)

<br/>

**Created by [<img src="assets/icons/star.svg" width="15" height="15" align="absmiddle" alt="" /> Subham-Maity](https://github.com/Subham-Maity) · [Instagram](https://www.instagram.com/subham_xam/)**

</div>

---

## <img src="assets/icons/zap.svg" width="22" height="22" align="absmiddle" alt="" /> How It Helps You Actually Learn Rust

| # | What You Do | Why It Works Better Than Watching Tutorials |
|---|---|---|
| 1 | <img src="assets/icons/shield.svg" width="16" height="16" align="absmiddle" alt="" /> **Fix broken Rust on purpose** | Every lesson hands you buggy code with a real `rustc` error (`E0382`, `E0425`, and friends). Click any error line to jump right to it and fix it without cheating. |
| 2 | <img src="assets/icons/target.svg" width="16" height="16" align="absmiddle" alt="" /> **Guess the output before hitting Run** | Lock in your prediction first. Guessed wrong? Write one quick sentence saying why - kills the *"change `&` to `*` and pray"* habit fast. |
| 3 | <img src="assets/icons/terminal.svg" width="16" height="16" align="absmiddle" alt="" /> **Practice real `cargo` commands** | Hands-on terminal tasks walk you through `cargo new`, `cargo fmt`, `cargo clippy`, and `cargo test` locally, so you never get stuck outside a browser box. |
| 4 | <img src="assets/icons/hammer.svg" width="16" height="16" align="absmiddle" alt="" /> **Explain it & beat the Boss** | Quick end-of-lesson checkpoints make sure you can explain the rule in plain English, followed by a multi-step Boss challenge to wrap up each chapter. |
| 5 | <img src="assets/icons/clock.svg" width="16" height="16" align="absmiddle" alt="" /> **Use the 15-minute debug timer** | Stuck on a bug? Start the built-in 15-minute timer and 5-step debugging guide to shrink the error calmly before asking AI or Discord. |
| 6 | <img src="assets/icons/sparkles.svg" width="16" height="16" align="absmiddle" alt="" /> **Zero login, zero tracking** | Open the site and start coding in 2 seconds. Your XP, answers, and drafts save in your browser with one-click JSON export and import. |

Every lesson follows one habit: **`predict -> code -> break it -> fix it -> explain it`**

---

## <img src="assets/icons/monitor.svg" width="22" height="22" align="absmiddle" alt="" /> See It in Action

| Live `rustc` Diagnostics Inside Lessons | Guided Curriculum & Ranks |
|---|---|
| <img src="assets/screens/02-compiler-fight.png" alt="Interactive Rust compiler fight lesson inside Rust Mastery" /> | <img src="assets/screens/03-curriculum-map.png" alt="Rust Mastery curriculum map" /> |

> Includes a standalone **[Rust Playground](https://learn-rust-interactive.vercel.app/playground)** (`rustc` + `clippy` + `rustfmt`, Edition `2024` / `2021`, shareable `#code=` links) and a **[Progress & Backup](https://learn-rust-interactive.vercel.app/progress)** page.

---

## <img src="assets/icons/layers.svg" width="22" height="22" align="absmiddle" alt="" /> What You Learn and Build

Whether you come from Python, JavaScript/TypeScript, Go, Java, C++, or zero systems background, you progress through three stages:

| Stage | Focus | What You Walk Away With |
|---|---|---|
| **1. Foundations** | Setup & Mental Model | How `rustc` compiles native binaries with zero garbage collector, installing `rustup` + VS Code / RustRover, and reading compiler hints calmly. |
| **2. Core Rust (`taskctl`)** | CLI Task Manager | Ownership, borrowing, slices, structs, enums, `Result` errors, modules, testing, generics, traits, lifetimes, closures, and iterators - building `taskctl` step by step. |
| **3. Systems & Async (`kvnode`)** | Networked KV Server | Smart pointers, threads, shared state, `tokio` async TCP, serialization, CLI/observability crates, macros, and building `kvnode`, a Redis-style key-value server. |

---

## <img src="assets/icons/terminal.svg" width="22" height="22" align="absmiddle" alt="" /> Run It Locally

Want to run the site on `localhost:3000`?

```bash
git clone https://github.com/Subham-Maity/learn-rust-interactive.git
cd learn-rust-interactive
yarn install
yarn dev
```

---

## <img src="assets/icons/handshake.svg" width="22" height="22" align="absmiddle" alt="" /> Author

Built and maintained by **Subham Maity**:
- **Live Site:** [learn-rust-interactive.vercel.app](https://learn-rust-interactive.vercel.app)
- **GitHub:** [github.com/Subham-Maity](https://github.com/Subham-Maity)
- **Instagram:** [@subham_xam](https://www.instagram.com/subham_xam/)

---

## <img src="assets/icons/file-text.svg" width="22" height="22" align="absmiddle" alt="" /> License

License pending - all rights reserved by the author until a `LICENSE` file is published.
