  import { useState } from "react";
  import { useInventory } from "@/context/InventoryContext";
  import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
  import { Button } from "@/components/ui/button";
  import { Badge } from "@/components/ui/badge";

  export default function AssetCatalog() {
    const { assets, handleTransaction, walletAddress, adminAddress } = useInventory();
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedAssetId, setSelectedAssetId] = useState("");
    const [borrowerName, setBorrowerName] = useState("");
    // State baru untuk menyimpan durasi sewa
    const [rentDuration, setRentDuration] = useState<number>(1);

    const isAdmin = Boolean(
      walletAddress && 
      adminAddress && 
      walletAddress.toLowerCase() === adminAddress.toLowerCase()
    );

    const openModal = (id: string) => {
      setSelectedAssetId(id);
      setBorrowerName(""); 
      setRentDuration(1); // Reset durasi ke 1 hari saat modal dibuka
      setIsModalOpen(true);
    };

    const submitTransaction = () => {
      if (borrowerName.trim() === "") {
        alert("Nama atau NIK KTP wajib diisi!");
        return;
      }
      if (rentDuration < 1) {
        alert("Durasi sewa minimal 1 hari!");
        return;
      }
      // Mengirim data nama dan durasi ke fungsi handleTransaction
      handleTransaction(selectedAssetId, "PINJAM", borrowerName, rentDuration);
      setIsModalOpen(false); 
    };

    return (
      <div className="w-full max-w-6xl mx-auto mt-8 relative">
        <h2 className="text-2xl font-bold mb-6">Katalog Rental Alat</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {assets.map((asset) => (
            <Card key={asset.id} className="overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow">
              <div className="h-48 w-full overflow-hidden bg-gray-100">
                <img 
                  src={asset.image} 
                  alt={asset.name} 
                  className={`w-full h-full object-cover transition-all ${asset.status !== "TERSEDIA" ? 'grayscale opacity-50' : ''}`}
  // MENANGANI JIKA GAMBAR BELUM DITAMBAHKAN DI VS CODE
                  onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1517420162041-8c64e651e8b7?auto=format&fit=crop&q=80&w=500"; 
                   }}
                />
              </div>
              <CardHeader>
                <CardTitle className="flex justify-between items-center text-lg">
                  <span className="truncate pr-2">{asset.name}</span>
                  <Badge variant={asset.status === "TERSEDIA" ? "default" : "destructive"}>
                    {asset.status}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {asset.status === "DIPINJAM" && asset.borrower && (
                  <div className="text-sm text-gray-500 flex flex-col gap-2">
                    <p>Disewa oleh: <span className="font-semibold text-gray-800">{asset.borrower}</span></p>
                    {/* Tampilkan durasi jika lebih dari 0 */}
                    {asset.rentDuration && asset.rentDuration > 0 ? (
                      <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-1 rounded inline-block w-max border border-blue-200">
                        Durasi: {asset.rentDuration} Hari
                      </span>
                    ) : null}
                  </div>
                )}
              </CardContent>
              
              {isAdmin ? (
                <CardFooter className="mt-auto border-t pt-4">
                  {asset.status === "TERSEDIA" ? (
                    <Button 
                      className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold" 
                      onClick={() => openModal(asset.id)} 
                    >
                      Proses Pinjaman Baru
                    </Button>
                  ) : (
                    <Button className="w-full bg-gray-300 text-gray-600" variant="outline" disabled>
                      Aset Sedang Disewa
                    </Button>
                  )}
                </CardFooter>
              ) : null}
            </Card>
          ))}
        </div>

        {/* --- CUSTOM MODAL UI --- */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
              <div className="bg-emerald-500 p-4">
                <h3 className="text-xl font-bold text-white">Input Data Penyewa</h3>
              </div>
              
              <div className="p-6">
                <p className="text-sm text-gray-600 mb-4">
                  Silakan masukkan data penyewa untuk dicatat permanen di jaringan Blockchain.
                </p>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                    <input 
                      type="text" 
                      placeholder="Misal: Budi Santoso" 
                      className="w-full border border-gray-300 rounded-lg p-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow"
                      value={borrowerName}
                      onChange={(e) => setBorrowerName(e.target.value)}
                      autoFocus
                    />
                  </div>

                  {/* Input untuk Durasi Sewa */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Durasi Sewa (Hari)</label>
                    <input 
                      type="number" 
                      min="1"
                      className="w-full border border-gray-300 rounded-lg p-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow"
                      value={rentDuration}
                      onChange={(e) => setRentDuration(Number(e.target.value))}
                      onKeyDown={(e) => { if (e.key === 'Enter') submitTransaction(); }}
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 mt-8">
                  <Button 
                    variant="outline" 
                    className="px-5 border-gray-300 text-gray-700"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Batal
                  </Button>
                  <Button 
                    className="px-5 bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={submitTransaction}
                  >
                    Konfirmasi Pinjaman
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }