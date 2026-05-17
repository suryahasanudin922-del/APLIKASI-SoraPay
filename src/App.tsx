import { useState, useEffect } from 'react';
import { 
  auth, 
  signInWithGoogle, 
  logout, 
  onAuthStateChanged, 
  User, 
  db, 
  Expense,
  handleFirestoreError,
  OperationType,
  testConnection
} from './lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { Toaster, toast } from 'react-hot-toast';
import { LogIn, LogOut, Wallet, Sparkles, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Dashboard from './components/Dashboard';
import CRUDInfo from './components/CRUDInfo';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setExpenses([]);
      return;
    }

    const q = query(
      collection(db, 'expenses'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const expenseData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Expense[];
      setExpenses(expenseData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'expenses');
    });

    return () => unsubscribe();
  }, [user]);

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
      toast.success('Selamat datang di SoraPay!');
    } catch (error: any) {
      toast.error('Gagal masuk: ' + error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Berhasil keluar');
    } catch (error: any) {
      toast.error('Gagal keluar: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Memuat SoraPay...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans overflow-x-hidden text-zinc-900">
      <Toaster 
        toastOptions={{
          style: {
            border: '4px solid black',
            borderRadius: '0',
            boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)',
            fontWeight: 900,
            textTransform: 'uppercase',
            fontSize: '12px'
          }
        }}
      />
      
      {/* Header Section */}
      <header className="h-20 px-4 md:px-8 flex items-center justify-between border-b-4 border-black bg-white sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <h1 className="text-3xl md:text-4xl font-black tracking-tighter">SORAPAY</h1>
          <div className="hidden md:block bg-yellow-300 border-2 border-black px-2 py-0.5 text-[8px] font-black rotate-3">GEN Z EDITION</div>
        </div>
        
        <div className="flex items-center gap-4">
          <span className="text-[10px] md:text-sm font-black uppercase tracking-widest hidden sm:block">Kelola cuanmu dengan gaya.</span>
          {user ? (
            <div className="flex items-center gap-3">
              <div className="text-right hidden md:block">
                <p className="text-xs font-black uppercase">{user.displayName}</p>
              </div>
              <img 
                src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                alt="Profile" 
                className="w-10 h-10 border-4 border-black"
              />
              <button 
                onClick={handleLogout}
                className="brutal-btn p-2 bg-red-400 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={handleLogin}
              className="brutal-btn px-4 py-2 bg-yellow-300 text-xs text-black"
            >
              Login via Google
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          {!user ? (
            <motion.div 
              key="hero"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col md:flex-row"
            >
              <div className="flex-1 flex flex-col justify-center p-8 md:p-16 gap-6">
                 <div className="bg-purple-600 text-white border-4 border-black p-4 rotate-[-2deg] w-fit shadow-brutal">
                    <p className="font-black italic uppercase text-lg">Investasi terbaik adalah dirimu!</p>
                 </div>
                 <h2 className="text-5xl md:text-8xl font-black tracking-tighter leading-[0.9] uppercase">
                    Mulai <span className="text-purple-600">Nabung</span> <br/> Hari Ini.
                 </h2>
                 <p className="max-w-md font-bold text-lg opacity-70">
                    SoraPay bantu atur jajanmu biar nggak boncoz. Modern, real-time, dan pastinya keren buat Gen Z.
                 </p>
                 <button 
                  onClick={handleLogin}
                  className="brutal-btn py-5 px-12 bg-yellow-300 text-2xl w-full md:w-fit mt-4"
                >
                  Gaskeun Login!
                </button>
              </div>
              <div className="flex-1 bg-blue-100 border-l-0 md:border-l-4 border-black flex items-center justify-center p-8 overflow-hidden relative">
                 <div className="absolute top-10 right-10 w-20 h-20 border-4 border-black rounded-full animate-bounce"></div>
                 <div className="absolute bottom-20 left-20 w-32 h-32 border-4 border-black rotate-45 animate-pulse bg-yellow-300"></div>
                 <div className="brutal-card-lg p-10 bg-white rotate-6 relative z-10 scale-110">
                    <div className="w-16 h-16 bg-black flex items-center justify-center mb-6">
                       <Wallet className="w-8 h-8 text-white" />
                    </div>
                    <div className="space-y-4">
                       <div className="h-6 w-48 bg-zinc-100 border-2 border-black"></div>
                       <div className="h-10 w-64 bg-zinc-200 border-2 border-black"></div>
                    </div>
                 </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="app-main"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-12 min-h-full"
            >
              {/* Sidebar Left: Form & CRUD Info */}
              <aside className="md:col-span-4 border-r-0 md:border-r-4 border-black p-6 bg-purple-50 flex flex-col gap-8">
                <div className="flex flex-col gap-2">
                   <h2 className="text-3xl font-black uppercase italic tracking-tighter">Sora Dashboard</h2>
                   <p className="text-xs font-bold opacity-60">Halo, {user.displayName?.split(' ')[0]}! Pantau cuanmu di sini. 🔥</p>
                </div>

                <CRUDInfo />

                <div className="brutal-card p-6 bg-white overflow-hidden relative">
                   <div className="absolute top-0 right-0 w-10 h-10 bg-yellow-300 border-l-2 border-b-2 border-black"></div>
                   <ExpenseForm 
                      userId={user.uid} 
                      editingExpense={editingExpense} 
                      onClearEdit={() => setEditingExpense(null)} 
                    />
                </div>
              </aside>

              {/* Main Content Right */}
              <section className="md:col-span-8 p-6 md:p-10 flex flex-col gap-10">
                <Dashboard expenses={expenses} />
                <ExpenseList 
                  expenses={expenses} 
                  onEdit={(exp) => {
                    setEditingExpense(exp);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }} 
                />
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Bar */}
      <footer className="h-12 bg-black text-white px-4 md:px-8 flex items-center justify-between text-[8px] md:text-[10px] font-black uppercase tracking-widest fixed bottom-0 w-full z-50">
        <div className="flex gap-4">
           <span>Database: Firestore Linked</span>
           <span className="hidden sm:inline">•</span>
           <span>Local: Active</span>
        </div>
        <div className="flex gap-4">
           <span className="hidden sm:inline">V1.0.2 SoraPay - Built with style</span>
           <span>© 2026</span>
        </div>
      </footer>
      <div className="h-12"></div> {/* Spacer for fixed footer */}
    </div>
  );
}
