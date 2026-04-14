/** Client-safe public env (NEXT_PUBLIC_* inlined at build). */

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://herd-behavior.vercel.app";

export const chainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID ?? 8453);

export const checkInContractAddress = process.env
  .NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS as `0x${string}` | undefined;

export const baseAppId =
  process.env.NEXT_PUBLIC_BASE_APP_ID?.trim() ||
  "69ddeadc98077b0aef404b25";

export const builderCode = process.env.NEXT_PUBLIC_BUILDER_CODE?.trim();

export const builderCodeSuffix = process.env.NEXT_PUBLIC_BUILDER_CODE_SUFFIX?.trim();

export const walletConnectProjectId =
  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim();
