# Chirpy

A guided learning project built as part of the [Boot.dev](https://boot.dev) "Learn Web Servers" course. Not intended for production use — validation, input sanitization, and code polish were intentionally deprioritized in favor of following the course progression.

## What it is

Chirpy is a Twitter-style microblogging REST API. It covers the full arc of building a web server from scratch: routing, middleware, authentication, authorization, and database persistence.

## What the course covered

The project was built chapter by chapter, each introducing a new concept:

- **HTTP fundamentals** — request/response cycle, status codes, headers
- **Routing** — structured API endpoints with Express 5
- **JSON handling** — parsing request bodies, shaping response payloads
- **Middleware** — logging, metrics tracking, centralized error handling
- **Static file serving** — serving an HTML frontend alongside the API
- **Authentication** — password hashing with Argon2, JWT access tokens, refresh token rotation
- **Authorization** — ownership checks, API key validation, role-based access via webhooks

## Stack

- **Node.js / TypeScript** with ESM modules
- **Express 5** for routing and middleware
- **PostgreSQL** via Drizzle ORM (auto-migrated on startup)
- **Argon2** for password hashing, **jsonwebtoken** for JWTs
- **Vitest** for unit tests on auth logic

## Caveats

This is a course project. As such:

- Input validation is minimal and not comprehensive
- Error messages are not hardened for a public API
- The codebase reflects the learning path, not production patterns
