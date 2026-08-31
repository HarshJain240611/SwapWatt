import {
  rpc,
  Contract,
  Address,
  TransactionBuilder,
  nativeToScVal,
  scValToNative,
} from "@stellar/stellar-sdk";
import type { xdr as XdrType } from "@stellar/stellar-sdk";

export const NETWORK_PASSPHRASE = "Test SDF Network ; September 2015";
export const RPC_URL = "https://soroban-testnet.stellar.org";

export const server = new rpc.Server(RPC_URL);

// --- ScVal converters ---
export function toScValAddress(addr: string): XdrType.ScVal {
  return new Address(addr).toScVal();
}

export function toScValString(val: string): XdrType.ScVal {
  return nativeToScVal(val, { type: "string" });
}

export function toScValI128(val: bigint | number): XdrType.ScVal {
  return nativeToScVal(BigInt(val), { type: "i128" });
}

export function toScValU64(val: bigint | number): XdrType.ScVal {
  return nativeToScVal(BigInt(val), { type: "u64" });
}

export function toScValU32(val: number): XdrType.ScVal {
  return nativeToScVal(val, { type: "u32" });
}

// --- Read-only simulated call ---
export async function readContract(
  contractId: string,
  method: string,
  params: XdrType.ScVal[],
  source?: string,
) {
  const contract = new Contract(contractId);
  const account = await server.getAccount(source ?? contractId);
  const tx = new TransactionBuilder(account, {
    fee: "100",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...params))
    .setNetworkPassphrase(NETWORK_PASSPHRASE)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(String(sim.error));
  }
  return (sim as rpc.Api.SimulateTransactionSuccessResponse).result?.retval;
}

// --- Build + simulate a state-changing tx, return XDR to be signed ---
export async function buildContractTx(
  contractId: string,
  method: string,
  params: XdrType.ScVal[],
  source: string,
): Promise<string> {
  const contract = new Contract(contractId);
  const account = await server.getAccount(source);
  const tx = new TransactionBuilder(account, {
    fee: "100",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...params))
    .setNetworkPassphrase(NETWORK_PASSPHRASE)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(String(sim.error));
  }
  const prepared = await rpc.assembleTransaction(tx, sim).build();
  return prepared.toXDR();
}

export { scValToNative };
