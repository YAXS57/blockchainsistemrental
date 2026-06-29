import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { toast } from "sonner";

declare global {
  interface Window {
    ethereum?: any;
  }
}

type WalletContextType = {
  account: string | null;
  chainId: string | null;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  shortAddress: string;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const shorten = (addr: string | null) =>
  addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : "";

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  // Auto-detect existing connection on mount
  useEffect(() => {
    const eth = window.ethereum;
    if (!eth) return;

    eth.request({ method: "eth_accounts" })
      .then((accs: string[]) => {
        if (accs.length > 0) setAccount(accs[0]);
      })
      .catch(() => {});

    eth.request({ method: "eth_chainId" })
      .then((cid: string) => setChainId(cid))
      .catch(() => {});

    const handleAccountsChanged = (accs: string[]) => {
      setAccount(accs[0] ?? null);
      if (accs.length === 0) toast.info("Wallet terputus");
    };
    const handleChainChanged = (cid: string) => {
      setChainId(cid);
      toast.info("Jaringan berubah");
    };

    eth.on?.("accountsChanged", handleAccountsChanged);
    eth.on?.("chainChanged", handleChainChanged);
    return () => {
      eth.removeListener?.("accountsChanged", handleAccountsChanged);
      eth.removeListener?.("chainChanged", handleChainChanged);
    };
  }, []);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      toast.error("MetaMask tidak terdeteksi", {
        description: "Silakan install MetaMask terlebih dahulu.",
        action: {
          label: "Install",
          onClick: () => window.open("https://metamask.io/download/", "_blank"),
        },
      });
      return;
    }
    try {
      setIsConnecting(true);
      const accs: string[] = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      const cid: string = await window.ethereum.request({ method: "eth_chainId" });
      setAccount(accs[0]);
      setChainId(cid);
      toast.success("Wallet terhubung", { description: shorten(accs[0]) });
    } catch (err: any) {
      if (err?.code === 4001) toast.error("Permintaan koneksi ditolak");
      else toast.error("Gagal menghubungkan wallet", { description: err?.message });
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAccount(null);
    toast.success("Wallet diputuskan");
  }, []);

  return (
    <WalletContext.Provider
      value={{ account, chainId, isConnecting, connect, disconnect, shortAddress: shorten(account) }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
};

export const networkName = (chainId: string | null) => {
  switch (chainId) {
    case "0x1": return "Ethereum";
    case "0x5": return "Goerli";
    case "0xaa36a7": return "Sepolia";
    case "0x89": return "Polygon";
    case "0x13881": return "Mumbai";
    case "0x38": return "BSC";
    default: return chainId ? "Unknown" : "";
  }
};
