/**
 * `server-only` throws on import outside a server component, which is the
 * whole point of it — and which stops Vitest importing any module that carries
 * the guard. Aliased to this no-op so a genuinely pure function inside a
 * server module stays testable without weakening the guard in the app build.
 */
export {};
