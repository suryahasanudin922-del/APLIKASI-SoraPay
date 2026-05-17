import { useMemo } from 'react';
import { Expense } from '../lib/firebase';
import { formatRupiah } from '../lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { Wallet, CreditCard, PieChart as PieIcon, TrendingUp } from 'lucide-react';

interface DashboardProps {
  expenses: Expense[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export default function Dashboard({ expenses }: DashboardProps) {
  const totalExpenses = useMemo(() => {
    return expenses.reduce((acc, curr) => acc + curr.amount, 0);
  }, [expenses]);

  const totalTransactions = expenses.length;

  const categoryData = useMemo(() => {
    const categories: Record<string, number> = {
      'Makanan': 0,
      'Minuman': 0,
      'Snack': 0,
      'Lain-lain': 0
    };
    expenses.forEach(exp => {
      if (categories[exp.category] !== undefined) {
        categories[exp.category] += exp.amount;
      }
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const dailyData = useMemo(() => {
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const amount = expenses
        .filter(exp => exp.date === date)
        .reduce((acc, curr) => acc + curr.amount, 0);
      
      const label = new Date(date).toLocaleDateString('id-ID', { weekday: 'short' });
      return { date: label, amount };
    });
  }, [expenses]);

  return (
    <div className="flex flex-col gap-6" id="financial-summary">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border-4 border-black p-4 bg-white relative overflow-hidden shadow-brutal">
          <div className="absolute -right-4 -bottom-4 opacity-10">
             <Wallet className="w-20 h-20 text-black" />
          </div>
          <p className="text-[10px] font-black uppercase opacity-50">Total Pengeluaran</p>
          <p className="text-2xl font-black italic">{formatRupiah(totalExpenses)}</p>
        </div>

        <div className="border-4 border-black p-4 bg-yellow-300 shadow-brutal">
          <p className="text-[10px] font-black uppercase opacity-50">Total Transaksi</p>
          <p className="text-2xl font-black italic">{totalTransactions} Kali</p>
        </div>

        <div className="border-4 border-black p-4 bg-purple-600 text-white shadow-brutal">
          <div className="flex justify-between items-end h-12 mb-2">
            {dailyData.map((d, i) => (
              <div 
                key={i} 
                className="w-2 bg-white" 
                style={{ height: `${Math.max(10, (d.amount / (Math.max(...dailyData.map(x => x.amount)) || 1)) * 100)}%` }}
              ></div>
            ))}
          </div>
          <p className="text-[10px] font-black uppercase">Tren Mingguan</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="charts-section">
        <div className="border-4 border-black p-6 bg-white shadow-brutal">
          <h3 className="text-lg font-black uppercase mb-4 italic">Trend Pengeluaran</h3>
          <div className="h-[250px]">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="0" vertical={false} stroke="#000" strokeWidth={1} />
                <XAxis dataKey="date" axisLine={{stroke: '#000', strokeWidth: 2}} tickLine={false} tick={{fill: '#000', fontSize: 10, fontWeight: 900}} />
                <YAxis hide />
                <Tooltip 
                  cursor={{fill: '#f0f0f0'}}
                  contentStyle={{border: '4px solid black', borderRadius: '0', boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)'}}
                  itemStyle={{fontWeight: 900, textTransform: 'uppercase'}}
                />
                <Bar dataKey="amount" fill="#7c3aed" stroke="#000" strokeWidth={2} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border-4 border-black p-6 bg-white shadow-brutal">
          <h3 className="text-lg font-black uppercase mb-4 italic">Kategori</h3>
          <div className="h-[250px] flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="#000"
                  strokeWidth={2}
                >
                  {categoryData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{border: '4px solid black', borderRadius: '0', boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)'}}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="w-1/3">
              {categoryData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2 mb-1">
                  <div className="w-3 h-3 border-2 border-black" style={{backgroundColor: COLORS[index % COLORS.length]}} />
                  <div className="text-[10px] font-black uppercase">
                    <span>{item.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
