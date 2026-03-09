import crypto from 'crypto';
import bs58 from 'bs58';
import { BLOCKHASH_CACHE_SIZE } from './constants';

export interface SignatureStatus {
  slot: bigint;
  err: string | null;
}

export class Ledger {
  currentSlot: bigint;
  validBlockhashes: Set<string>;
  blockhashOrder: string[];
  signatures: Map<string, SignatureStatus>;

  constructor() {
    this.currentSlot = 0n;
    this.validBlockhashes = new Set();
    this.blockhashOrder = [];
    this.signatures = new Map();
  }

  getSlot(): bigint {
    return this.currentSlot;
  }

  incrementSlot(): void {
    this.currentSlot++;
  }

  generateBlockhash(): string {
    const bytes = crypto.randomBytes(32);
    const hash = bs58.encode(bytes);

    this.validBlockhashes.add(hash);
    this.blockhashOrder.push(hash);

    while (this.blockhashOrder.length > BLOCKHASH_CACHE_SIZE) {
      const old = this.blockhashOrder.shift()!;
      this.validBlockhashes.delete(old);
    }

    return hash;
  }

  isValidBlockhash(hash: string): boolean {
    return this.validBlockhashes.has(hash);
  }

  recordSignature(sig: string, err: string | null): void {
    this.signatures.set(sig, { slot: this.currentSlot, err });
  }

  getSignatureStatus(sig: string): SignatureStatus | null {
    return this.signatures.get(sig) || null;
  }
}
