<div align="center">

<img src="assets/logo.svg" alt="Rust Mastery Logo" width="112" />

# Rust Mastery

### Stop reading 500-page Rust docs and still losing fights with the borrow checker. Break code, guess what happens before hitting Run, and ship real Rust.

## [Start Learning Live -> learn-rust-interactive.vercel.app](https://learn-rust-interactive.vercel.app)






https://github.com/user-attachments/assets/616a68c8-dcee-440c-b7ac-bfa53ad081f0






<img src="assets/cover.jpg" alt="Rust Mastery - Learn Rust by fighting the compiler" width="880" />

<br/>

Most Rust tutorials give you `println!("Hello, world!")`, pat you on the back, and jump straight to `Pin<Box<dyn Future>>`.<br/>
**Rust Mastery** is a free interactive course built for developers from **any language**. Read short lessons, fight real `rustc` errors in your browser, run `cargo` on your machine, and build two real projects: **`taskctl`** and **`kvnode`**.

[![Open Live Site](https://img.shields.io/badge/live-learn--rust--interactive.vercel.app-ff7a33?logo=vercel)](https://learn-rust-interactive.vercel.app)
![Rust Edition 2024](https://img.shields.io/badge/rust-edition%202024-e0b04c?logo=rust)
![Projects: taskctl & kvnode](https://img.shields.io/badge/projects-taskctl%20%2B%20kvnode-46cdb0)
![Zero Login](https://img.shields.io/badge/saves-100%25%20local%20JSON-86a8e7)
[![License](https://img.shields.io/badge/license-Personal%20Study%20Only-f0525b)](LICENSE)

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

Whether you come from Python, JavaScript/TypeScript, Go, Java, C++, or zero systems background, you go through **all 19 phases** from first principles to shipping two real projects (`taskctl` and `kvnode`):

| Phase | Topic | Project | What You Walk Away With |
|---|---|---|---|
| `00` | **Rust Foundations & Local Setup** | `foundations` | Why Rust skips the garbage collector, how `rustc` builds native binaries, and setting up `rustup` + VS Code / RustRover. |
| `01` | **Setup and Compiler Habits** | `taskctl` | Daily Cargo muscle memory (`check`, `build`, `fmt`, `clippy`) and reading compiler errors calmly. |
| `02` | **Variables, Constants, and Primitives** | `taskctl` | Immutability by default, shadowing, `const`, integer overflow semantics, floats, chars, and `usize`. |
| `03` | **Compound Stack Types, Control Flow & Functions** | `taskctl` | Tuples, arrays, expression-based `if`/`loop`/`match`, and clean stack-first functions. |
| `04` | **Ownership, the Core Memory Model** | `taskctl` | Single-owner memory rules, move semantics, `Copy` vs `Clone`, and deterministic `Drop` cleanup. |
| `05` | **Borrowing, Slices, and Strings** | `taskctl` | Shared (`&T`) and mutable (`&mut T`) borrows, slice views, and cleanly separating `String` from `&str`. |
| `06` | **Structs, Enums, and Pattern Matching** | `taskctl` | Domain modeling with structs, data-carrying enums, exhaustive `match`, and null-free `Option<T>`. |
| `07` | **Error Handling** | `taskctl` | Explicit `Result<T, E>` flows, the `?` operator, custom errors, and separating bugs from recoverable failures. |
| `08` | **Collections** | `taskctl` | Dynamic heap storage with `Vec`, `HashMap`, `BTreeMap`, `VecDeque`, and `HashSet`. |
| `09` | **Modules, Crates, and Testing** | `taskctl` | Multi-file modules, strict `pub` encapsulation, unit/integration tests, and doc tests in Cargo. |
| `10` | **Generics and Traits** | `taskctl` | Zero-cost polymorphism, trait bounds, standard traits, and static vs dynamic (`dyn Trait`) dispatch. |
| `11` | **Lifetimes** | `taskctl` | Reading `'a` lifetime annotations as compile-time borrow contracts linking references - not runtime magic. |
| `12` | **Closures and Iterators** | `taskctl` | `Fn`/`FnMut`/`FnOnce` capture rules, lazy iterator chains, and custom `Iterator` implementations. |
| `13` | **Smart Pointers and Interior Mutability** | `kvnode` | `Box`, `Rc`, `Arc`, `RefCell`, and `Weak` for heap graphs when single ownership is not enough. |
| `14` | **Threads and Shared State** | `kvnode` | OS threads, `mpsc` channels, `Mutex`/`RwLock`, `Send`/`Sync`, and compile-time data-race safety. |
| `15` | **Async and Tokio** | `kvnode` | Lazy poll-driven futures, async tasks, `select!`, channels, and non-blocking TCP sockets with Tokio. |
| `16` | **Real-World Systems Skills** | `kvnode` | Buffered disk logs, `clap` CLIs, `serde` codecs, framed TCP, `tracing`, backpressure, and graceful shutdown. |
| `17` | **Advanced Rust** | `kvnode` | `unsafe` invariants, C FFI, declarative & proc macros (`syn`/`quote`), and type-state APIs. |
| `18` | **Final Capstone** | `kvnode` | Build `kvnode`, a single-node Redis-style KV server with WAL persistence, plus a replicated cluster extension. |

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

Copyright (c) 2026 **Subham Maity**. All rights reserved. See [LICENSE](LICENSE) for full terms.

- **Allowed:** Free for individual learners to view, clone, and run locally for personal, non-commercial study.
- **Not Allowed Without Written Permission:** Using any lessons, exercises, or code to teach or create courses, videos, tutorials, livestreams, or bootcamps (free or paid) on YouTube, Udemy, or any other platform, rehosting/redeploying the site, or any commercial use. To obtain a teaching or commercial license, contact [Subham Maity](https://github.com/Subham-Maity).
