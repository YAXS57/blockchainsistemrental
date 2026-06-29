import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { useInventory } from "@/context/InventoryContext"; 

const CONTRACT_ADDRESS = "0x5132962e7e4A9885f92C48beAaE8c7729796027F"; 

const CONTRACT_ABI = [
  "event AssetBorrowed(uint256 id, string borrower, uint256 timestamp, uint256 durationDays)",
  "event AssetReturned(uint256 id, string borrower, uint256 timestamp)",
  "event AssetDamaged(uint256 id, string reason)"
];

const ASSET_NAMES: Record<string, string> = {
  "1": "Kamera Sinema Sony FX3",
  "2": "Lensa G-Master 70-200mm f/2.8",
  "3": "Drone DJI Inspire 3",
  "4": "Sony Alpha a6400"
};

interface LogEntry {
  txHash: string;
  assetName: string;
  action: "DIPINJAM" | "DIKEMBALIKAN" | "RUSAK";
  borrower: string;
  timestamp: number;
}

export default function TransactionLog() {
  const { assets } = useInventory(); 
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlockchainLogs = async () => {
      if (!window.ethereum) {
        setLoading(false);
        return;
      }

      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

        const [borrowEvs, returnEvs, damageEvs] = await Promise.all([
          contract.queryFilter(contract.filters.AssetBorrowed()),
          contract.queryFilter(contract.filters.AssetReturned()),
          contract.queryFilter(contract.filters.AssetDamaged())
        ]);

        let allLogs: LogEntry[] = [];

        borrowEvs.forEach((e: any) => {
          allLogs.push({
            txHash: e.transactionHash,
            assetName: ASSET_NAMES[e.args[0].toString()] || `Aset #${e.args[0]}`,
            action: "DIPINJAM" as const,
            borrower: `${e.args[1]} (Selama ${e.args[3]} Hari)`, 
            timestamp: Number(e.args[2]) * 1000
          });
        });

        returnEvs.forEach((e: any) => {
          allLogs.push({
            txHash: e.transactionHash,
            assetName: ASSET_NAMES[e.args[0].toString()] || `Aset #${e.args[0]}`,
            action: "DIKEMBALIKAN" as const,
            borrower: e.args[1],
            timestamp: Number(e.args[2]) * 1000
          });
        });

        const damagedLogsParsed = await Promise.all(damageEvs.map(async (e: any) => {
          const block = await e.getBlock();
          return {
            txHash: e.transactionHash,
            assetName: ASSET_NAMES[e.args[0].toString()] || `Aset #${e.args[0]}`,
            action: "RUSAK" as const, // <-- INI FIX-NYA (as const)
            borrower: e.args[1], 
            timestamp: block.timestamp * 1000 
          };
        }));
        
        allLogs.push(...damagedLogsParsed);

        allLogs.sort((a, b) => b.timestamp - a.timestamp);
        
        setLogs(allLogs);
        setLoading(false);
      } catch (error) {
        console.error("Gagal menarik log dari Sepolia", error);
        setLoading(false);
      }
    };

    fetchBlockchainLogs();
  }, [assets]); 

  const getActionColor = (action: string) => {
    switch (action) {
      case "DIPINJAM": return "bg-rose-100 text-rose-700 border-rose-200";
      case "DIKEMBALIKAN": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "RUSAK": return "bg-orange-100 text-orange-700 border-orange-200";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <div className="flex items-center gap-2 mb-6">
        <h3 className="text-xl font-bold">Riwayat Transaksi Permanen</h3>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border text-xs font-semibold text-slate-600">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          Live from Sepolia
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
          <span className="ml-3 text-gray-500 font-medium">Sinkronisasi Ledger Blockchain...</span>
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          Belum ada riwayat transaksi di Smart Contract ini.
        </div>
      ) : (
        <div className="space-y-4">
          {logs.map((log, index) => (
            <div key={index} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border bg-slate-50 hover:bg-slate-100 transition-colors">
              <div className="mb-2 md:mb-0">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-bold text-gray-800">{log.assetName}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase border ${getActionColor(log.action)}`}>
                    {log.action}
                  </span>
                </div>
                
                <div className="text-sm text-gray-600 mt-1">
                  {log.action === "RUSAK" ? "Catatan Kerusakan: " : "Penyewa: "}
                  <span className="font-semibold text-gray-900">{log.borrower}</span>
                </div>
                
                <div className="text-xs text-gray-500 font-mono mt-2">
                  Tx: <a href={`https://sepolia.etherscan.io/tx/${log.txHash}`} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline">{log.txHash}</a>
                </div>
              </div>
              
              <div className="text-left md:text-right">
                {log.timestamp > 0 && (
                  <div className="text-xs text-gray-500 font-mono">
                    {new Date(log.timestamp).toLocaleString("id-ID", {
                      day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}