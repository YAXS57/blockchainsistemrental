import { Package, Clock } from "lucide-react";

export const Hero = () => {
  return (
    <section className="relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
      <div className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            Powered by Blockchain
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-foreground md:text-6xl">
            Transparansi Aset{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Komunitas
            </span>
          </h1>
          <p className="mt-6 text-base text-muted-foreground md:text-lg">
            Sistem peminjaman barang inventaris warga yang aman, real-time, dan
            tercatat permanen menggunakan teknologi Blockchain.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-3 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Package className="h-5 w-5" />
              </span>
              <div className="text-left">
                <div className="text-xs font-medium text-muted-foreground">Total Aset</div>
                <div className="text-2xl font-bold text-foreground">15</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-3 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20 text-foreground">
                <Clock className="h-5 w-5" />
              </span>
              <div className="text-left">
                <div className="text-xs font-medium text-muted-foreground">Sedang Dipinjam</div>
                <div className="text-2xl font-bold text-foreground">3</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
