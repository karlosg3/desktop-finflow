import { Installment } from '../interfaces';
import { updateInstallment, deleteInstallment } from '../api';

interface InstallmentsPageProps {
  installments: Installment[];
  showValues: boolean;
  onBack: () => void;
  onRefresh: () => void;
}

export function InstallmentsPage({
  installments,
  showValues,
  onBack,
  onRefresh,
}: InstallmentsPageProps) {
  const formatCurrency = (val: number) => {
    if (!showValues) return '$••••••';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  const handlePayInstallment = async (inst: Installment) => {
    if (inst.remainingInstallments <= 0) return;
    const newRemaining = inst.remainingInstallments - 1;
    await updateInstallment(inst.id, { remainingInstallments: newRemaining });
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this installment plan?')) {
      await deleteInstallment(id);
      onRefresh();
    }
  };

  return (
    <div className="wii-channel p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 mb-6 border-b border-slate-300 gap-4">
        <h2 className="text-2xl font-black uppercase text-amber-600 flex items-center gap-2">
          <i className="fa-solid fa-calendar-check"></i> Active Installment Plans (
          {installments.length})
        </h2>
        <button onClick={onBack} className="wii-button px-4 py-2 rounded-2xl font-bold text-sm">
          <i className="fa-solid fa-chevron-left mr-1.5"></i> Back to Wii Menu
        </button>
      </div>

      <div className="space-y-4">
        {installments.map((inst) => {
          const paidCount = inst.totalInstallments - inst.remainingInstallments;
          const isCompleted = inst.remainingInstallments === 0;

          return (
            <div
              key={inst.id}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative group"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase bg-amber-100 text-amber-700 px-2.5 py-0.5 rounded-full">
                    {inst.category}
                  </span>
                  {isCompleted && (
                    <span className="text-xs font-black uppercase bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                      Fully Paid
                    </span>
                  )}
                </div>
                <h3 className="font-black text-xl text-slate-800 mt-1">{inst.description}</h3>
                <p className="text-xs font-bold text-slate-500">
                  Total Purchase: {formatCurrency(inst.totalAmount)}
                </p>
              </div>

              <div className="flex items-center gap-4 text-right">
                <div>
                  <p className="text-xs font-bold text-slate-400">Progress</p>
                  <p className="font-extrabold text-slate-800">
                    {paidCount} / {inst.totalInstallments} paid
                  </p>
                </div>

                <div className="bg-amber-50 p-3 rounded-2xl border border-amber-200 text-center min-w-[120px]">
                  <p className="text-xs font-bold text-amber-700">Monthly Bill</p>
                  <p className="text-lg font-black text-amber-700">
                    {formatCurrency(inst.monthlyAmount)}
                  </p>
                </div>

                <div className="flex gap-2">
                  {!isCompleted && (
                    <button
                      onClick={() => handlePayInstallment(inst)}
                      className="wii-button px-3 py-2 rounded-xl text-xs font-extrabold text-emerald-700"
                      title="Register Monthly Payment"
                    >
                      Pay Bill
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(inst.id)}
                    className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-rose-600 hover:text-white flex items-center justify-center text-slate-400 text-xs transition"
                    title="Delete Plan"
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
