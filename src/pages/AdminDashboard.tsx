import { useEffect, useState } from "react";
import { useInventory, ActionType } from "@/context/InventoryContext";
import { Button } from "@/components/ui/button";

export default function AdminDashboard() {
  const { assets, handleTransaction, addAssetFromUI, syncAssets } = useInventory();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState("");
  const [damageCategory, setDamageCategory] = useState("Kerusakan Ringan (Lecet) - Denda Rp 100.000");
  const [inputReason, setInputReason] = useState("");

  // State untuk form tambah barang baru
  const [newAssetName, setNewAssetName] = useState("");
  const [newAssetImageUrl, setNewAssetImageUrl] = useState(""); // State baru untuk URL gambar

  useEffect(() => {
    syncAssets();
  }, []);

  const openAdminModal = (id: string) => {
    setSelectedAssetId(id);
    setDamageCategory("Kerusakan Ringan (Lecet) - Denda Rp 100.000"); 
    setInputReason("");
    setIsModalOpen(true);
  };

  const submitAdminAction = () => {
    const finalReason = damageCategory === "Lainnya (Tulis Manual)" ? inputReason : damageCategory;
    if (finalReason.trim() === "") {
      alert("Alasan kerusakan tidak boleh kosong!");
      return;
    }
    handleTransaction(selectedAssetId, "RUSAK", finalReason);
    setIsModalOpen(false);
  };

  const handleAddAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (newAssetName.trim() === "" || newAssetImageUrl.trim() === "") {
      alert("Nama alat dan URL gambar wajib diisi!");
      return;
    }
    
    // Mengirim nama dan URL gambar ke blockchain
    addAssetFromUI(newAssetName, newAssetImageUrl);
    setNewAssetName(""); 
    setNewAssetImageUrl(""); 
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Panel Pengurus</h1>
        <Button variant="outline" onClick={syncAssets}>Refresh Data</Button>
      </div>

      {/* --- FORM TAMBAH ALAT BARU DENGAN INPUT URL --- */}
      <div className="p-6 border rounded-xl bg-gray-50 shadow-sm mb-8">
        <h2 className="text-lg font-bold mb-4">Tambah Alat Rental Baru</h2>
        <form onSubmit={handleAddAsset} className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <input 
              type="text" 
              placeholder="Nama alat (Misal: Kamera Sony FX3)" 
              className="flex-1 border border-gray-300 rounded-lg p-3 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
              value={newAssetName}
              onChange={(e) => setNewAssetName(e.target.value)}
            />
            <input 
              type="text" 
              placeholder="Tautan URL Gambar (https://images.unsplash.com/...)" 
              className="flex-1 border border-gray-300 rounded-lg p-3 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
              value={newAssetImageUrl}
              onChange={(e) => setNewAssetImageUrl(e.target.value)}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 w-full md:w-auto">
              Tambah ke Blockchain
            </Button>
          </div>
        </form>
      </div>

      {/* --- DAFTAR ALAT YANG ADA --- */}
      <h2 className="text-xl font-bold mb-4">Manajemen Status Alat ({assets.length})</h2>
      <div className="space-y-4">
        {assets.length === 0 ? (
          <p className="text-gray-500 italic text-center p-8 border rounded-xl bg-white">Belum ada alat yang terdaftar di Blockchain.</p>
        ) : (
          assets.map((asset) => (
            <div key={asset.id} className="p-6 border rounded-xl bg-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-lg">
                  <span className="text-gray-400 mr-2">#{asset.id}</span>
                  {asset.name}
                </h3>
                <div className="text-sm text-gray-500 mt-1 flex flex-wrap items-center gap-2">
                  Status: 
                  <span className={`font-bold px-2 py-0.5 rounded text-xs uppercase ${
                    asset.status === 'TERSEDIA' ? 'bg-emerald-100 text-emerald-700' : 
                    asset.status === 'DIPINJAM' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {asset.status}
                  </span> 
                  
                  {asset.borrower && (
                    <span className="border-l border-gray-300 pl-2 ml-1">
                      Penyewa: <span className="font-semibold text-gray-800">{asset.borrower}</span>
                    </span>
                  )}
                  
                  {asset.status === "DIPINJAM" && asset.rentDuration && (
                    <span className="bg-blue-50 border border-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-semibold">
                      {asset.rentDuration} Hari
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 items-center">
                {asset.status === "TERSEDIA" && (
                  <span className="text-sm text-gray-400 italic px-4">Aman di Gudang</span>
                )}

                {asset.status === "DIPINJAM" && (
                  <>
                    <Button onClick={() => handleTransaction(asset.id, "KEMBALI")} className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm">
                      Barang Kembali
                    </Button>
                    <Button onClick={() => openAdminModal(asset.id)} className="bg-rose-600 hover:bg-rose-700 text-white shadow-sm border border-rose-700">
                      Lapor Rusak
                    </Button>
                  </>
                )}

                {asset.status === "RUSAK" && (
                  <Button onClick={() => handleTransaction(asset.id, "PERBAIKI")} className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
                    Servis Selesai
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

{/* MODAL LAPOR KERUSAKAN - VERSI SELARAS UI */}
{isModalOpen && (
  <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
    {/* Menggunakan rounded-2xl agar lebih 'soft' dan modern */}
    <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-8 max-w-sm w-full animate-in fade-in zoom-in duration-200">
      
      {/* Header Modal */}
      <div className="mb-6">
        <h3 className="text-2xl font-extrabold text-slate-800">Lapor Kerusakan</h3>
        <p className="text-sm text-slate-500 mt-1">Pilih kategori kerusakan aset.</p>
      </div>
      
      {/* Konten Dropdown */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Kategori Denda
          </label>
          <select 
            className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 text-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all cursor-pointer"
            value={damageCategory}
            onChange={(e) => setDamageCategory(e.target.value)}
          >
            <option value="Kerusakan Ringan (Lecet) - Denda Rp 100.000">Ringan (Lecet) - Rp 100k</option>
            <option value="Kerusakan Sedang (Retak) - Denda Rp 350.000">Sedang (Retak) - Rp 350k</option>
            <option value="Kerusakan Fatal (Mati) - Ganti Unit">Fatal (Mati) - Ganti Unit</option>
            <option value="Lainnya (Tulis Manual)">Lainnya (Manual)</option>
          </select>
        </div>

        {damageCategory === "Lainnya (Tulis Manual)" && (
          <textarea 
            rows={3}
            placeholder="Jelaskan detail kerusakan..." 
            className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-white"
            value={inputReason}
            onChange={(e) => setInputReason(e.target.value)}
          />
        )}
      </div>
      
      {/* Footer Tombol */}
      <div className="flex gap-3 mt-8">
        <button 
          onClick={() => setIsModalOpen(false)}
          className="flex-1 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition-all"
        >
          Batal
        </button>
        <button 
          onClick={submitAdminAction}
          className="flex-1 py-3 rounded-xl font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-200 transition-all"
        >
          Konfirmasi
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}