import React, { createContext, useContext, useState, useEffect } from "react";
import { ethers } from "ethers";

// PENTING: GANTI dengan alamat kontrak hasil DEPLOY ULANG Anda!
const CONTRACT_ADDRESS = "0x5132962e7e4A9885f92C48beAaE8c7729796027F"; 

const CONTRACT_ABI = [
  "function addAsset(string memory _name, string memory _imageUrl) public", // ABI Diperbarui
  "function assetCount() public view returns (uint256)", 
  "function borrowAsset(uint256 _id, string memory _borrowerKtp, uint256 _durationDays) public",
  "function returnAsset(uint256 _id) public",
  "function markAsDamaged(uint256 _id, string memory _reason) public",
  "function repairAsset(uint256 _id) public",
  // ABI view assets disesuaikan untuk mengembalikan 7 parameter dari Struct
  "function assets(uint256 _id) public view returns (uint256 id, string name, uint8 status, string currentBorrower, uint256 borrowTimestamp, uint256 rentDuration, string imageUrl)",
  "function admin() public view returns (address)"
];

declare global { interface Window { ethereum?: any; } }

export type ActionType = "PINJAM" | "KEMBALI" | "RUSAK" | "PERBAIKI";

export interface Asset {
  id: string;
  name: string;
  image: string;
  status: "TERSEDIA" | "DIPINJAM" | "RUSAK"; 
  borrower?: string;
  borrowTimestamp?: number;
  rentDuration?: number;
}

interface InventoryContextType {
  assets: Asset[];
  walletAddress: string | null;
  adminAddress: string | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  handleTransaction: (assetId: string, action: ActionType, data?: string, duration?: number) => Promise<void>;
  addAssetFromUI: (name: string, imageUrl: string) => Promise<void>; // Ditambahkan imageUrl
  syncAssets: () => Promise<void>;
  txStatus: "IDLE" | "LOADING" | "SUCCESS" | "ERROR";
  setTxStatus: React.Dispatch<React.SetStateAction<"IDLE" | "LOADING" | "SUCCESS" | "ERROR">>;
  txMessage: string;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider = ({ children }: { children: React.ReactNode }) => {
  const [walletAddress, setWalletAddress] = useState<string | null>(() => localStorage.getItem("walletAddr"));
  const [adminAddress, setAdminAddress] = useState<string | null>(null);
  const [assets, setAssets] = useState<Asset[]>([]); 
  const [txStatus, setTxStatus] = useState<"IDLE" | "LOADING" | "SUCCESS" | "ERROR">("IDLE");
  const [txMessage, setTxMessage] = useState("");

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask tidak terinstal di browser Anda!");
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      setWalletAddress(accounts[0]);
      localStorage.setItem("walletAddr", accounts[0]);
      window.location.reload(); 
    } catch (error) {
      console.error("Gagal menghubungkan:", error);
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    localStorage.removeItem("walletAddr");
    window.location.reload();
  };

  const syncAssetsWithBlockchain = async () => {
    if (!window.ethereum) return;
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
      
      const contractAdmin = await contract.admin();
      setAdminAddress(contractAdmin.toLowerCase());

      const totalCount = await contract.assetCount();
      const count = Number(totalCount);
      
      const updatedAssets: Asset[] = [];

      for (let i = 1; i <= count; i++) {
        const blockchainData = await contract.assets(i);
        const statusMap = ["TERSEDIA", "DIPINJAM", "RUSAK"];
        
        updatedAssets.push({
          id: i.toString(),
          name: blockchainData.name,
          // UPDATE: Mengambil URL gambar langsung yang tersimpan On-Chain di Blockchain
          image: blockchainData.imageUrl || "https://images.unsplash.com/photo-1517420162041-8c64e651e8b7?w=500", 
          status: statusMap[Number(blockchainData.status)] as any,
          borrower: blockchainData.currentBorrower !== "" ? blockchainData.currentBorrower : undefined,
          rentDuration: Number(blockchainData.rentDuration)
        });
      }
      
      setAssets(updatedAssets);
    } catch (e) { console.error("Sync gagal:", e); }
  };

  useEffect(() => { syncAssetsWithBlockchain(); }, [walletAddress]);

  // UPDATE: Fungsi addAssetFromUI mengirim name dan imageUrl ke Blockchain
  const addAssetFromUI = async (name: string, imageUrl: string) => {
    try {
      setTxStatus("LOADING");
      setTxMessage("Menambahkan Alat ke Blockchain...");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      const tx = await contract.addAsset(name, imageUrl);
      await tx.wait();

      setTxStatus("SUCCESS");
      setTxMessage("Alat Berhasil Ditambahkan!");
      await syncAssetsWithBlockchain();
      setTimeout(() => setTxStatus("IDLE"), 2000);
    } catch (e) {
      setTxStatus("ERROR");
      setTxMessage("Gagal menambah alat.");
    }
  };

  const handleTransaction = async (assetId: string, action: ActionType, data?: string, duration: number = 1) => {
    try {
      setTxStatus("LOADING");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      const numericId = parseInt(assetId); 
      
      let tx;
      if (action === "PINJAM") tx = await contract.borrowAsset(numericId, data || "User", duration);
      else if (action === "KEMBALI") tx = await contract.returnAsset(numericId);
      else if (action === "RUSAK") tx = await contract.markAsDamaged(numericId, data || "Rusak");
      else if (action === "PERBAIKI") tx = await contract.repairAsset(numericId);

      setTxMessage("Memproses di Blockchain...");
      await tx.wait();
      
      setTxStatus("SUCCESS");
      setTxMessage("Transaksi Berhasil!");
      await syncAssetsWithBlockchain(); 
      setTimeout(() => setTxStatus("IDLE"), 2000);
    } catch (e) {
      setTxStatus("ERROR");
      setTxMessage("Transaksi Gagal.");
    }
  };

  return (
    <InventoryContext.Provider 
      value={{ 
        assets, 
        walletAddress, 
        adminAddress, 
        connectWallet,      
        disconnectWallet,   
        handleTransaction,
        addAssetFromUI, 
        syncAssets: syncAssetsWithBlockchain, 
        txStatus, 
        setTxStatus, 
        txMessage 
      }}
    >
      {children}
      {txStatus !== "IDLE" && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999]">
          <div className="bg-white p-8 rounded-2xl text-center shadow-xl">
            {txStatus === "LOADING" && <div className="animate-spin h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>}
            <h3 className="font-bold text-lg">{txStatus === "LOADING" ? "Memproses..." : txMessage}</h3>
            {txStatus === "ERROR" && <button onClick={() => setTxStatus("IDLE")} className="mt-4 bg-gray-200 px-4 py-2 rounded">Tutup</button>}
          </div>
        </div>
      )}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => useContext(InventoryContext)!;