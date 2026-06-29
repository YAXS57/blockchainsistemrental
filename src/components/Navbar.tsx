import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useInventory } from "@/context/InventoryContext";

export default function Navbar() {
  const { walletAddress, adminAddress, connectWallet, disconnectWallet } = useInventory();

  return (
    <nav className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">B</span>
          </div>
          <span className="font-bold text-xl tracking-tight text-gray-900">BlockInventory</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link to="/" className="text-sm font-medium hover:text-blue-600">Beranda</Link>
          
          {/* Cek Admin Dinamis */}
          {walletAddress && adminAddress && walletAddress.toLowerCase() === adminAddress && (
            <Link to="/admin" className="text-sm font-bold text-orange-600 hover:underline">Admin Panel</Link>
          )}

          {walletAddress ? (
            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-xs text-gray-500 font-medium">Connected</span>
                <span className="text-sm font-mono font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-200">
                  {walletAddress.substring(0, 6)}...{walletAddress.substring(38)}
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={disconnectWallet}>Disconnect</Button>
            </div>
          ) : (
            <Button onClick={connectWallet} className="flex items-center gap-2 shadow-md">
              Connect MetaMask (Admin)
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}