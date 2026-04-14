import { http, createConfig, createStorage, cookieStorage } from "wagmi";
import { base } from "wagmi/chains";
import { injected, baseAccount, walletConnect } from "wagmi/connectors";

import { getBuilderDataSuffix } from "@/lib/builder-suffix";
import { walletConnectProjectId } from "@/lib/env";

const dataSuffix = getBuilderDataSuffix();

const connectors = [
  injected(),
  baseAccount({ appName: "Herd Behavior" }),
  ...(walletConnectProjectId
    ? [
        walletConnect({
          projectId: walletConnectProjectId,
          showQrModal: true,
        }),
      ]
    : []),
];

export const wagmiConfig = createConfig({
  chains: [base],
  connectors,
  storage: createStorage({ storage: cookieStorage }),
  ssr: true,
  ...(dataSuffix ? { dataSuffix } : {}),
  transports: {
    [base.id]: http(),
  },
});

declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}
