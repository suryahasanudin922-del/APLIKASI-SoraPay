import { useState, useMemo } from 'react';
import { Expense, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { deleteDoc, doc } from 'firebase/firestore';
import { formatRupiah } from '../lib/utils';
import { toast } from 'react-hot-toast';
import { 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  Calendar, 
  Tag,
  ArrowUpDown
} from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
}

export default function ExpenseList({ expenses, onEdit }: ExpenseListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter(exp => {
        const matchesSearch = exp.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === '' || exp.category === filterCategory;
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
      });
  }, [expenses, searchTerm, filterCategory, sortOrder]);

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus pengeluaran ini?')) {
      try {
        await deleteDoc(doc(db, 'expenses', id));
        toast.success('Pengeluaran Berhasil Dihapus');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `expenses/${id}`);
        toast.error('Gagal menghapus data');
      }
    }
  };

  return (
    <div className="flex flex-col gap-6" id="expense-list">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-black uppercase italic">Riwayat Transaksi</h2>
        
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 md:flex-none">
            <input
              type="text"
              placeholder="Cari..."
              className="brutal-input pl-4 pr-4 py-2 w-full md:w-48"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="brutal-input w-full md:w-40"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="">Kategori</option>
            <option value="Makanan">Makanan</option>
            <option value="Minuman">Minuman</option>
            <option value="Snack">Snack</option>
            <option value="Lain-lain">Lain-lain</option>
          </select>

          <button
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="brutal-btn p-2 bg-white text-xs h-10 px-4"
          >
            {sortOrder === 'desc' ? 'Terbaru' : 'Terlama'}
          </button>
        </div>
      </div>

      <div className="border-4 border-black bg-white overflow-hidden shadow-brutal flex flex-col">
        <div className="bg-black text-white p-3 flex font-black text-xs uppercase tracking-tighter">
          <div className="w-5/12">Item / Deskripsi</div>
          <div className="w-2/12 hidden md:block">Kategori</div>
          <div className="w-2/12">Tanggal</div>
          <div className="w-2/12 text-right">Jumlah</div>
          <div className="w-1/12 text-right"></div>
        </div>
        
        <div className="divide-y-2 divide-black">
          {filteredExpenses.length === 0 ? (
            <div className="p-12 text-center text-xs font-black uppercase opacity-40">
              Data tidak ditemukan
            </div>
          ) : (
            filteredExpenses.map((expense) => (
              <div key={expense.id} className="p-4 flex items-center text-xs font-bold hover:bg-zinc-50 transition-colors group">
                <div className="w-5/12">
                  <p className="font-black text-sm uppercase">{expense.name}</p>
                  {expense.description && (
                    <p className="text-[10px] opacity-60 italic">{expense.description}</p>
                  )}
                </div>
                <div className="w-2/12 hidden md:block">
                  <span className="bg-yellow-200 px-2 py-0.5 border border-black uppercase text-[9px] font-black">
                    {expense.category}
                  </span>
                </div>
                <div className="w-2/12 text-gray-600">
                   {new Date(expense.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                </div>
                <div className="w-2/12 text-right font-black text-sm">
                  {formatRupiah(expense.amount)}
                </div>
                <div className="w-1/12 flex justify-end gap-2">
                   <div className="flex gap-1">
                      <button
                        onClick={() => onEdit(expense)}
                        className="p-1.5 border-2 border-black bg-white hover:bg-yellow-300 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(expense.id)}
                        className="p-1.5 border-2 border-black bg-red-400 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                   </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
