import { Buffer } from "buffer";
import { Address } from "@stellar/stellar-sdk";
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from "@stellar/stellar-sdk/contract";
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Timepoint,
  Duration,
} from "@stellar/stellar-sdk/contract";
export * from "@stellar/stellar-sdk";
export * as contract from "@stellar/stellar-sdk/contract";
export * as rpc from "@stellar/stellar-sdk/rpc";

if (typeof window !== "undefined") {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}


export const networks = {
  testnet: {
    networkPassphrase: "Test SDF Network ; September 2015",
    contractId: "CDCHF5GAMIYPYT3H7F5GQUIQGA7L2A57V6OKYZMHAFXOIC5LWR4GL2E2",
  }
} as const


export interface Bid {
  bidder: string;
  price: i128;
}

export const Errors = {
  1: {message:"NotRegistered"},
  2: {message:"InsufficientEnergy"},
  3: {message:"AuctionNotFound"},
  4: {message:"AuctionClosed"},
  5: {message:"BidTooLow"},
  6: {message:"NotSeller"},
  7: {message:"AlreadyBid"},
  8: {message:"AuctionNotEnded"}
}


export interface Meter {
  consumption: i128;
  owner: string;
  production: i128;
  surplus: i128;
}


export interface Auction {
  amount: i128;
  end: u64;
  id: u64;
  min_price: i128;
  seller: string;
  status: u32;
}

export type DataKey = {tag: "Meter", values: readonly [string]} | {tag: "Energy", values: readonly [string]} | {tag: "Credit", values: readonly [string]} | {tag: "Auction", values: readonly [u64]} | {tag: "Bids", values: readonly [u64]} | {tag: "Counter", values: void};

export interface Client {
  /**
   * Construct and simulate a get_meter transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Returns None if the meter has not been registered (no panic).
   */
  get_meter: ({owner}: {owner: string}, options?: MethodOptions) => Promise<AssembledTransaction<Option<Meter>>>

  /**
   * Construct and simulate a place_bid transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Bidder commits a per-unit price on an active auction.
   */
  place_bid: ({bidder, auction_id, price}: {bidder: string, auction_id: u64, price: i128}, options?: MethodOptions) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a get_credit transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_credit: ({user}: {user: string}, options?: MethodOptions) => Promise<AssembledTransaction<i128>>

  /**
   * Construct and simulate a get_auction transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_auction: ({auction_id}: {auction_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Auction>>

  /**
   * Construct and simulate a get_balance transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_balance: ({user}: {user: string}, options?: MethodOptions) => Promise<AssembledTransaction<i128>>

  /**
   * Construct and simulate a cancel_auction transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Seller cancels an active auction before expiry and reclaims energy.
   */
  cancel_auction: ({auction_id}: {auction_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a consume_energy transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Consume energy units from a user's balance and meter.
   */
  consume_energy: ({user, units}: {user: string, units: i128}, options?: MethodOptions) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a create_auction transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Seller escrows surplus energy into an auction. Returns auction id.
   */
  create_auction: ({seller, amount, min_price, duration_secs}: {seller: string, amount: i128, min_price: i128, duration_secs: u64}, options?: MethodOptions) => Promise<AssembledTransaction<u64>>

  /**
   * Construct and simulate a register_meter transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Register a seller/buyer's smart meter. Idempotent: no-op if already registered.
   */
  register_meter: ({owner}: {owner: string}, options?: MethodOptions) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a finalize_auction transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Settle auction to the highest bidder; seller earns price*amount credits.
   */
  finalize_auction: ({auction_id}: {auction_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a report_production transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Simulated smart-meter reporting: add produced units to meter and energy balance.
   */
  report_production: ({user, produced}: {user: string, produced: i128}, options?: MethodOptions) => Promise<AssembledTransaction<null>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAAAQAAAAAAAAAAAAAAA0JpZAAAAAACAAAAAAAAAAZiaWRkZXIAAAAAABMAAAAAAAAABXByaWNlAAAAAAAACw==",
        "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAACAAAAAAAAAANTm90UmVnaXN0ZXJlZAAAAAAAAAEAAAAAAAAAEkluc3VmZmljaWVudEVuZXJneQAAAAAAAgAAAAAAAAAPQXVjdGlvbk5vdEZvdW5kAAAAAAMAAAAAAAAADUF1Y3Rpb25DbG9zZWQAAAAAAAAEAAAAAAAAAAlCaWRUb29Mb3cAAAAAAAAFAAAAAAAAAAlOb3RTZWxsZXIAAAAAAAAGAAAAAAAAAApBbHJlYWR5QmlkAAAAAAAHAAAAAAAAAA9BdWN0aW9uTm90RW5kZWQAAAAACA==",
        "AAAAAQAAAAAAAAAAAAAABU1ldGVyAAAAAAAABAAAAAAAAAALY29uc3VtcHRpb24AAAAACwAAAAAAAAAFb3duZXIAAAAAAAATAAAAAAAAAApwcm9kdWN0aW9uAAAAAAALAAAAAAAAAAdzdXJwbHVzAAAAAAs=",
        "AAAAAQAAAAAAAAAAAAAAB0F1Y3Rpb24AAAAABgAAAAAAAAAGYW1vdW50AAAAAAALAAAAAAAAAANlbmQAAAAABgAAAAAAAAACaWQAAAAAAAYAAAAAAAAACW1pbl9wcmljZQAAAAAAAAsAAAAAAAAABnNlbGxlcgAAAAAAEwAAAAAAAAAGc3RhdHVzAAAAAAAE",
        "AAAAAgAAAAAAAAAAAAAAB0RhdGFLZXkAAAAABgAAAAEAAAAAAAAABU1ldGVyAAAAAAAAAQAAABMAAAABAAAAAAAAAAZFbmVyZ3kAAAAAAAEAAAATAAAAAQAAAAAAAAAGQ3JlZGl0AAAAAAABAAAAEwAAAAEAAAAAAAAAB0F1Y3Rpb24AAAAAAQAAAAYAAAABAAAAAAAAAARCaWRzAAAAAQAAAAYAAAAAAAAAAAAAAAdDb3VudGVyAA==",
        "AAAAAAAAAD1SZXR1cm5zIE5vbmUgaWYgdGhlIG1ldGVyIGhhcyBub3QgYmVlbiByZWdpc3RlcmVkIChubyBwYW5pYykuAAAAAAAACWdldF9tZXRlcgAAAAAAAAEAAAAAAAAABW93bmVyAAAAAAAAEwAAAAEAAAPoAAAH0AAAAAVNZXRlcgAAAA==",
        "AAAAAAAAADVCaWRkZXIgY29tbWl0cyBhIHBlci11bml0IHByaWNlIG9uIGFuIGFjdGl2ZSBhdWN0aW9uLgAAAAAAAAlwbGFjZV9iaWQAAAAAAAADAAAAAAAAAAZiaWRkZXIAAAAAABMAAAAAAAAACmF1Y3Rpb25faWQAAAAAAAYAAAAAAAAABXByaWNlAAAAAAAACwAAAAA=",
        "AAAAAAAAAAAAAAAKZ2V0X2NyZWRpdAAAAAAAAQAAAAAAAAAEdXNlcgAAABMAAAABAAAACw==",
        "AAAAAAAAAAAAAAALZ2V0X2F1Y3Rpb24AAAAAAQAAAAAAAAAKYXVjdGlvbl9pZAAAAAAABgAAAAEAAAfQAAAAB0F1Y3Rpb24A",
        "AAAAAAAAAAAAAAALZ2V0X2JhbGFuY2UAAAAAAQAAAAAAAAAEdXNlcgAAABMAAAABAAAACw==",
        "AAAAAAAAAENTZWxsZXIgY2FuY2VscyBhbiBhY3RpdmUgYXVjdGlvbiBiZWZvcmUgZXhwaXJ5IGFuZCByZWNsYWltcyBlbmVyZ3kuAAAAAA5jYW5jZWxfYXVjdGlvbgAAAAAAAQAAAAAAAAAKYXVjdGlvbl9pZAAAAAAABgAAAAA=",
        "AAAAAAAAADVDb25zdW1lIGVuZXJneSB1bml0cyBmcm9tIGEgdXNlcidzIGJhbGFuY2UgYW5kIG1ldGVyLgAAAAAAAA5jb25zdW1lX2VuZXJneQAAAAAAAgAAAAAAAAAEdXNlcgAAABMAAAAAAAAABXVuaXRzAAAAAAAACwAAAAA=",
        "AAAAAAAAAEJTZWxsZXIgZXNjcm93cyBzdXJwbHVzIGVuZXJneSBpbnRvIGFuIGF1Y3Rpb24uIFJldHVybnMgYXVjdGlvbiBpZC4AAAAAAA5jcmVhdGVfYXVjdGlvbgAAAAAABAAAAAAAAAAGc2VsbGVyAAAAAAATAAAAAAAAAAZhbW91bnQAAAAAAAsAAAAAAAAACW1pbl9wcmljZQAAAAAAAAsAAAAAAAAADWR1cmF0aW9uX3NlY3MAAAAAAAAGAAAAAQAAAAY=",
        "AAAAAAAAAE9SZWdpc3RlciBhIHNlbGxlci9idXllcidzIHNtYXJ0IG1ldGVyLiBJZGVtcG90ZW50OiBuby1vcCBpZiBhbHJlYWR5IHJlZ2lzdGVyZWQuAAAAAA5yZWdpc3Rlcl9tZXRlcgAAAAAAAQAAAAAAAAAFb3duZXIAAAAAAAATAAAAAA==",
        "AAAAAAAAAEhTZXR0bGUgYXVjdGlvbiB0byB0aGUgaGlnaGVzdCBiaWRkZXI7IHNlbGxlciBlYXJucyBwcmljZSphbW91bnQgY3JlZGl0cy4AAAAQZmluYWxpemVfYXVjdGlvbgAAAAEAAAAAAAAACmF1Y3Rpb25faWQAAAAAAAYAAAAA",
        "AAAAAAAAAFBTaW11bGF0ZWQgc21hcnQtbWV0ZXIgcmVwb3J0aW5nOiBhZGQgcHJvZHVjZWQgdW5pdHMgdG8gbWV0ZXIgYW5kIGVuZXJneSBiYWxhbmNlLgAAABFyZXBvcnRfcHJvZHVjdGlvbgAAAAAAAAIAAAAAAAAABHVzZXIAAAATAAAAAAAAAAhwcm9kdWNlZAAAAAsAAAAA" ]),
      options
    )
  }
  public readonly fromJSON = {
    get_meter: this.txFromJSON<Option<Meter>>,
        place_bid: this.txFromJSON<null>,
        get_credit: this.txFromJSON<i128>,
        get_auction: this.txFromJSON<Auction>,
        get_balance: this.txFromJSON<i128>,
        cancel_auction: this.txFromJSON<null>,
        consume_energy: this.txFromJSON<null>,
        create_auction: this.txFromJSON<u64>,
        register_meter: this.txFromJSON<null>,
        finalize_auction: this.txFromJSON<null>,
        report_production: this.txFromJSON<null>
  }
}