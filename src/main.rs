use std::process::ExitCode;

/// mimalloc handles a server's many small, short-lived allocations across
/// threads faster than the system allocator.
#[global_allocator]
static GLOBAL: mimalloc::MiMalloc = mimalloc::MiMalloc;

fn main() -> ExitCode {
    // Vercel's standalone Rust runtime hands the server its listening port
    // through `PORT`; the framework reads `SERVER_PORT`. Map one to the
    // other when the framework variable is unset, so the same binary runs
    // unchanged on `cargo run` (8000) and on Vercel.
    if let Ok(port) = std::env::var("PORT")
        && std::env::var("SERVER_PORT").is_err()
    {
        // Safe: `main` runs before any thread spawns, so no other thread
        // can observe the environment mid-update.
        unsafe { std::env::set_var("SERVER_PORT", port) };
    }

    app::configure().run()
}
