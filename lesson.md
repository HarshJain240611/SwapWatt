# Findings & Lessons

## Contract (Soroban P2P Energy Marketplace)

- Contract lives at `contract/contracts/contract/src/`. Only `lib.rs` and `test.rs` are modified.
- soroban-sdk v25 workspace. Tests: `cd contract && cargo test` (all 11 pass).
- Contract modules: meter registration, production reporting, energy consumption, and an energy auction (escrow + bids + settle/cancel).

### ABI (v2 — changed from original deploy)
- `register` was renamed to **`register_meter(owner: Address)`** and is now **idempotent** (early-returns if the meter already exists, never overwrites/resets it).
- `MeterData { meter_id, production }` → **`Meter { owner, production, consumption, surplus }`** (surplus = production - consumption, the tradable amount).
- `consume_energy` now also decrements the meter's `consumption`/`surplus`.
- **`get_meter(owner) -> Option<Meter>`** no longer panics — returns `None` for an unregistered owner.
- Auction logic (create_auction, place_bid, finalize_auction, cancel_auction) unchanged.

### Key Soroban patterns used
- Storage keys via `#[contracttype] enum DataKey { Meter(Address), ... }`.
- Persistent storage for per-user/per-auction data; instance storage for the auction counter.
- `#[derive(Clone, Debug, Eq, PartialEq)]` on custom structs (Meter, Auction, Bid) required for `.iter()` over Vec/Map values AND for `assert_eq!` / `Option` comparison in tests.
- `require_auth()` on all state-changing functions.
- Errors via `#[contracterror]` + `panic_with_error!`.
- Returning `Option<T>` for graceful missing-resource reads (no panic).

## Client (Next.js + Stellar)

- Next.js 16.2.6 (breaking changes vs older Next — read `node_modules/next/dist/docs`).
- Deps: `@stellar/stellar-sdk@17.0.1`, `@stellar/freighter-api@6.0.1`, `contract` (file:packages/contract).
- Contract bindings generated with the CLI:
  `stellar contract bindings typescript --network testnet --contract-id <ID> --output-dir packages/contract`
- The generated package must be built before use:
  `cd packages/contract && bun x tsc` (deps resolved via a symlink to the top-level node_modules).
- Added `"contract": "file:packages/contract"` then `bun add contract@file:packages/contract` to link it.

### Critical gotchas (Next.js / Freighter / bindings)
1. **JSX requires `.tsx` extension.** A `.ts` file containing JSX (e.g. the wallet provider returning JSX) fails Turbopack parsing with a confusing "Expected '>'" error. Rename to `.tsx`.
2. **`ScVal` / `Transaction` types are NOT exported from the top-level `@stellar/stellar-sdk`** in v17. Use manual `xdr.ScVal` or import from `@stellar/stellar-sdk/xdr`. Since we use generated bindings, we dropped manual ScVal wrappers entirely.
3. **Generated bindings `AssembledTransaction.signAndSend()` needs a `signTransaction` + `publicKey`.** Freighter's `signTransaction(xdr, {networkPassphrase})` returns `{ signedTxXdr }` which matches the bindings' expected signer contract. Wire it through `Client` options:
   ```ts
   new Client({
     rpcUrl, networkPassphrase, contractId,
     publicKey: address,
     signTransaction: async (txXdr) => {
       const r = await freighterSignTransaction(txXdr, { networkPassphrase });
       return { signedTxXdr: r.signedTxXdr };
     },
   })
   ```
4. **Freighter is a browser-only wallet.** Guard all wallet/contract logic on the client; the page must be a Client Component (`"use client"`).
5. **Verify a funded account is connected** before sending transactions — Stellar accounts must be funded to sign/auth.
6. **Read-only contract calls** return `AssembledTransaction` whose simulated result is on `.result`; state-changing calls need `signAndSend()`.

### Lint / build hygiene
- The generated `packages/contract/**` should be ESLint-ignored (auto-generated code triggers `no-unsafe-declaration-merging`, `ban-ts-comment`, unused-import warnings).
- `react-hooks/set-state-in-effect`: fetching on-chain data on mount via an async `refresh()` that resolves to setState is flagged; add an inline disable with a comment (it's async external-data loading).
- Keep forms controlled; re-fetch after each transaction to update balances.

## Addresses
- Contract (testnet, **new deploy — current ABI**): `CDCHF5GAMIYPYT3H7F5GQUIQGA7L2A57V6OKYZMHAFXOIC5LWR4GL2E2`
- Set via `NEXT_PUBLIC_CONTRACT_ADDRESS` env var (`client/.env.local`, `client/.env.example`).
- Old deploy (stale ABI): `CAASFG6JZZSPQN6CEPWSJODQHOIPX4WDTKKRTS74X435AS35CEMC7H3W`

### Client now uses generated typed bindings (NOT manual ScVal wrappers)
- Regenerated bindings for the current deploy:
  `stellar contract bindings typescript --network testnet --contract-id CDCHF... --output-dir packages/contract`
- `src/hooks/useContract.ts` imports `{ Client as ContractClient, networks } from "contract"` (path: `@/packages/contract` → package name `contract` via `file:packages/contract`).
- **Name collision gotcha:** the generated `index.ts` does `export * from "@stellar/stellar-sdk"`, which re-exports the SDK's `Contract` class too. So `Contract` from `"contract"` is the SDK builder (string constructor), NOT the generated client. The generated client class is named `Client` — import it as `Client as ContractClient`. `new ContractClient({ rpcUrl, networkPassphrase, contractId, publicKey, signTransaction })`.
- **Generated client methods are async** and return `Promise<AssembledTransaction<...>>`, so you must `await` the method call before chaining `.signAndSend()`: `const tx = await c.register_meter({owner}); await tx.signAndSend();`.
- `signAndSend()` requires `publicKey` + `signTransaction` (Freighter returns `{ signedTxXdr }`, wrap it: `async (xdr) => ({ signedTxXdr: await signXDR(xdr) })`). `await signAndSend()` resolves only after the tx is finalized (polls `getTransaction`).
- Read-only calls (`get_balance`, `get_credit`, `get_meter`, `get_auction`) work on a wallet-less client via `.result`. i128/u64 come back as `bigint` — use `.toString()`/`Number()`.
- `dist` fragility: `bun install` snapshots `node_modules/contract` from `packages/contract`. If `dist` is missing, Next can't resolve `"contract"`. Client `build` script now runs `bun run --cwd packages/contract build` (tsc) before `next build`. After regenerating bindings, also `cd packages/contract && bun x tsc` to rebuild `dist`.

### Removed: manual ScVal wrapper approach
- `src/hooks/useContract.ts` previously used manual ScVal wrappers via `src/lib/stellar.ts` (`readContract`/`buildContractTx`). It now uses the fully typed generated client; no manual ScVal conversion needed.
