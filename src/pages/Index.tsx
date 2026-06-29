import AssetCatalog from "@/components/AssetCatalog";
import TransactionLog from "@/components/TransactionLog";

export default function Index() {
  return (
    <div className="container mx-auto p-4 min-h-screen pb-12">
      <div className="mb-8 text-center mt-6">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-2">BLOCKINVENTORY</h1>
        <p className="text-muted-foreground text-lg">
          Sistem Pencatatan Penyewaan Alat Berbasis Smart Contract
        </p>
      </div>
      
      {/* Memanggil komponen katalog barang */}
      <AssetCatalog />

      <div className="mt-16">
        {/* Memanggil komponen riwayat transaksi */}
        <TransactionLog />
      </div>
    </div>
  );
}