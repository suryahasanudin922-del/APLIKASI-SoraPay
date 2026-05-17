import { Info } from 'lucide-react';

export default function CRUDInfo() {
  return (
    <div className="brutal-card p-4 bg-white" id="crud-info-box">
      <div className="flex items-center gap-2 mb-2">
        <h3 className="text-xs font-black uppercase bg-black text-white inline-block px-2 py-1">Makna CRUD dalam aplikasi ini</h3>
      </div>
      <ul className="text-[11px] font-bold space-y-1">
        <li><span className="text-purple-600 font-black">C</span>REATE &bull; Tambah pengeluaran</li>
        <li><span className="text-purple-600 font-black">R</span>EAD &bull; Daftar transaksi</li>
        <li><span className="text-purple-600 font-black">U</span>PDATE &bull; Ubah data</li>
        <li><span className="text-purple-600 font-black">D</span>ELETE &bull; Hapus catatan</li>
      </ul>
    </div>
  );
}
