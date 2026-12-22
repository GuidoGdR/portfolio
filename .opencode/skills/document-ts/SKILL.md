---
name: document-ts
description: Use when the user asks you to document TypeScript or JavaScript code, add or improve TypeScript comments/JSDoc, or apply documentation rules to a TypeScript or JavaScript project. Use ONLY for TypeScript and JavaScript documentation tasks.
---

# Document TypeScript (Contract over Implementation)

Apply these rules when documenting TypeScript or JavaScript code. The goal is to produce stable, maintainable comments that reflect the component's contract — not its internals.

The examples use TypeScript syntax. In plain JavaScript, omit the type annotations (or describe types in JSDoc) while keeping the same documentation rules.

## Rules

### 1. Contract, not Implementation

Document the **what** and the **why**, not the **how**. Do not mention internal libraries, concrete data structures, algorithms, intermediate flows, or any detail that could change with a refactor.

```ts
// BAD: Documents implementation (details that may change)
/**
 * ParseMessage decodes the payload using JSON.parse and maps it to a
 * Message object. On failure, it throws an Error created with new Error.
 */

// GOOD: Documents the contract (purpose + stable responsibility)
/**
 * ParseMessage decodes an input payload into a Message.
 * It throws if the payload does not match the expected format.
 */
```

### 2. No Text Coupling (Modules)

The file-level comment describes the **general purpose** and the **domain** the module covers.
**Do not list** the functions, classes, or types it exports — that becomes outdated as the module grows.

```ts
// BAD: Catalogs what it contains (becomes stale)
/**
 * Provides createUser, getUser, updateUser, deleteUser functions
 * and the User type for managing users.
 */

// GOOD: Describes the domain (stays valid)
/**
 * Manages the identity and lifecycle of system users.
 */
```

### 3. Conciseness and Stability

Short, direct comments that define what the component **should always do**.
Use present simple, active voice, no filler words ("this function", "this method").
If a comment could become invalid when the internal logic changes, it is poorly written.

```ts
// BAD: Verbose, tied to current implementation
/**
 * This function takes a context, validates that the user has admin
 * permissions by querying the permissions table, and if authorized
 * sends a notification email through the configured SMTP service.
 */

// GOOD: Concise, describes the permanent responsibility
/**
 * AuthorizeAdmin checks that the context contains admin credentials
 * before allowing the operation.
 */
```

### 4. Standard JSDoc Format

Comments must follow TypeScript / JSDoc conventions:

- **Function / Method / Class / Type**: use a JSDoc block `/** ... */`; the summary starts with the symbol name.
- **Module**: a file-level JSDoc comment describes the domain. Prefer a plain domain description over listing what the module contains.
- **Tags**: use `@param`, `@returns`, and `@throws` to express the contract. Do not repeat what the TypeScript signature already states.
- **No redundant comments**: if a function such as `getUser()` is self-explanatory, leave it uncommented.
- **Document public, omit private** unless there is a non-obvious design decision.

```ts
/**
 * Manages authentication and authorization for the API.
 */

/**
 * Token represents an access credential issued after a successful login.
 */
interface Token {
  value: string;
}

/**
 * ValidateToken checks that the token is valid and has not expired.
 * @param token - Access credential to verify.
 * @returns True when the token can still be used.
 */
function validateToken(token: Token): boolean { ... }
```

## Self-review checklist

Before finalizing a comment, mentally check:

- [ ] Would it disappear if the implementation changed? → Rewrite it.
- [ ] Does it name a library, DB, or internal detail? → Delete it.
- [ ] Does it enumerate module exports? → Reduce to domain.
- [ ] Does it start with the symbol name? → Fix it.
- [ ] Does it repeat the TypeScript signature? → Remove it.
- [ ] Is it longer than 2 lines without reason? → Shorten it.
