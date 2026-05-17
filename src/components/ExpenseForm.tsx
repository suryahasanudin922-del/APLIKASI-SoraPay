import React, { useState, useEffect } from 'react';
import { Expense, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import { PlusCircle, Save, X } from 'lucide-react';

interface ExpenseFormProps {
  userId: string;
  editingExpense: Expense | null;
  onClearEdit: () => void;
}

export default function ExpenseForm({ userId, editingExpense, onClearEdit }: ExpenseFormProps) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingExpense) {
      setName(editingExpense.name);
      setAmount(editingExpense.amount.toString());
      setCategory(editingExpense.category);
      setDate(editingExpense.date);
      setDescription(editingExpense.description || '');
    } else {
      resetForm();
    }
  }, [editingExpense]);

  const resetForm = () => {
    setName('');
    setAmount('');
    setCategory('');
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validasi
    if (!name.trim()) {
      toast.error('Nama Pengeluaran wajib diisi');
      return;
    }
    if (!amount || isNaN(Number(amount))) {
      toast.error('Jumlah Pengeluaran harus berupa angka');
      return;
    }
    if (!category) {
      toast.error('Kategori wajib dipilih');
      return;
    }
    if (!date) {
      toast.error('Tanggal wajib diisi');
      return;
    }

    setIsSubmitting(true);
    try {
      const expenseData = {
        userId,
        name,
        amount: Number(amount),
        category,
        date,
        description,
        updatedAt: serverTimestamp(),
      };

      if (editingExpense) {
        await updateDoc(doc(db, 'expenses', editingExpense.id), expenseData);
        toast.success('Pengeluaran Berhasil Diubah');
        onClearEdit();
      } else {
        await addDoc(collection(db, 'expenses'), {
          ...expenseData,
          createdAt: serverTimestamp(),
        });
        toast.success('Pengeluaran Berhasil Disimpan');
      }
      resetForm();
    } catch (error) {
      handleFirestoreError(error, editingExpense ? OperationType.UPDATE : OperationType.CREATE, 'expenses');
      toast.error('Gagal menyimpan data');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" id="expense-form">
      <h3 className="text-lg font-black uppercase italic">
        {editingExpense ? 'Edit Pengeluaran' : 'Tambah Pengeluaran'}
      </h3>
      
      <div className="space-y-3">
        <div>
          <label className="text-[10px] font-black uppercase opacity-60 mb-1 block">Nama Pengeluaran</label>
          <input
            type="text"
            className="brutal-input"
            placeholder="Kopi Kenangan"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] font-black uppercase opacity-60 mb-1 block">Jumlah (Rp)</label>
            <input
              type="number"
              className="brutal-input"
              placeholder="25000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase opacity-60 mb-1 block">Kategori</label>
            <select
              className="brutal-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Pilih...</option>
              <option value="Makanan">Makanan</option>
              <option value="Minuman">Minuman</option>
              <option value="Snack">Snack</option>
              <option value="Lain-lain">Lain-lain</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-[10px] font-black uppercase opacity-60 mb-1 block">Tanggal</label>
          <input
            type="date"
            className="brutal-input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div>
          <label className="text-[10px] font-black uppercase opacity-60 mb-1 block">Deskripsi</label>
          <textarea
            className="brutal-input h-20 resize-none"
            placeholder="Detail opsional..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 brutal-btn py-3 bg-purple-600 text-white disabled:opacity-50"
          id="btn-save-expense"
        >
          {isSubmitting ? '...' : editingExpense ? 'Simpan' : 'Simpan Pengeluaran'}
        </button>
        
        {editingExpense && (
          <button
            type="button"
            onClick={onClearEdit}
            className="brutal-btn px-4 bg-white text-black"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    </form>
  );
}
