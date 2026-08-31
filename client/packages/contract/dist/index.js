import { Buffer } from "buffer";
import { Client as ContractClient, Spec as ContractSpec, } from "@stellar/stellar-sdk/contract";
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
};
export const Errors = {
    1: { message: "NotRegistered" },
    2: { message: "InsufficientEnergy" },
    3: { message: "AuctionNotFound" },
    4: { message: "AuctionClosed" },
    5: { message: "BidTooLow" },
    6: { message: "NotSeller" },
    7: { message: "AlreadyBid" },
    8: { message: "AuctionNotEnded" }
};
export class Client extends ContractClient {
    options;
    static async deploy(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options) {
        return ContractClient.deploy(null, options);
    }
    constructor(options) {
        super(new ContractSpec(["AAAAAQAAAAAAAAAAAAAAA0JpZAAAAAACAAAAAAAAAAZiaWRkZXIAAAAAABMAAAAAAAAABXByaWNlAAAAAAAACw==",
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
            "AAAAAAAAAFBTaW11bGF0ZWQgc21hcnQtbWV0ZXIgcmVwb3J0aW5nOiBhZGQgcHJvZHVjZWQgdW5pdHMgdG8gbWV0ZXIgYW5kIGVuZXJneSBiYWxhbmNlLgAAABFyZXBvcnRfcHJvZHVjdGlvbgAAAAAAAAIAAAAAAAAABHVzZXIAAAATAAAAAAAAAAhwcm9kdWNlZAAAAAsAAAAA"]), options);
        this.options = options;
    }
    fromJSON = {
        get_meter: (this.txFromJSON),
        place_bid: (this.txFromJSON),
        get_credit: (this.txFromJSON),
        get_auction: (this.txFromJSON),
        get_balance: (this.txFromJSON),
        cancel_auction: (this.txFromJSON),
        consume_energy: (this.txFromJSON),
        create_auction: (this.txFromJSON),
        register_meter: (this.txFromJSON),
        finalize_auction: (this.txFromJSON),
        report_production: (this.txFromJSON)
    };
}
