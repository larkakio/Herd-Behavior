import { Attribution } from "ox/erc8021";
import type { Hex } from "viem";

import { builderCode, builderCodeSuffix } from "@/lib/env";

/**
 * ERC-8021 suffix for Builder Code attribution.
 * Prefer explicit hex override; otherwise derive from bc_* code via ox.
 */
export function getBuilderDataSuffix(): Hex | undefined {
  if (builderCodeSuffix?.startsWith("0x")) {
    return builderCodeSuffix as Hex;
  }
  if (!builderCode) return undefined;
  return Attribution.toDataSuffix({ codes: [builderCode] });
}
