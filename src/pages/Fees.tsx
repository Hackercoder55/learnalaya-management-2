import { useState } from 'react';
import { Search, IndianRupee, Link as LinkIcon, Send, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { useFees } from '../hooks/useData';

export default function Fees() {
  const [searchTerm, setSearchTerm] = useState('');
  const { data: fees, isLoading, isError } = useFees();

  const filteredFees = fees?.filter(fee => 
    fee.students?.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    fee.students?.last_name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Fees & Finance</h1>
          <p className="text-sm text-neutral-400 dark:text-neutral-400 mt-1">Track payments and manage Razorpay links.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-neutral-900 dark:text-white rounded-lg transition-colors text-sm font-medium">
          <IndianRupee className="w-4 h-4 mr-2" />
          Generate Invoices
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl">
          <p className="text-sm font-medium text-neutral-400 dark:text-neutral-400 mb-2">Total Collected (This Month)</p>
          <h3 className="text-3xl font-bold text-emerald-400">₹0</h3>
        </div>
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl">
          <p className="text-sm font-medium text-neutral-400 dark:text-neutral-400 mb-2">Pending Dues</p>
          <h3 className="text-3xl font-bold text-amber-400">₹0</h3>
        </div>
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl">
          <p className="text-sm font-medium text-neutral-400 dark:text-neutral-400 mb-2">Overdue Dues</p>
          <h3 className="text-3xl font-bold text-red-400">₹0</h3>
        </div>
      </div>

      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-white dark:bg-neutral-900/50">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 dark:text-neutral-400" />
            <input
              type="text"
              placeholder="Search by student name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg pl-10 pr-4 py-2 text-sm text-neutral-900 dark:text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-shadow"
            />
          </div>
          <div className="flex gap-2">
             <button className="px-3 py-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-700 text-neutral-900 dark:text-white rounded-lg transition-colors text-sm font-medium border border-neutral-300 dark:border-neutral-700">
               Filter
             </button>
          </div>
        </div>

        <div className="overflow-x-auto min-h-[300px]">
          {isLoading ? (
            <div className="flex justify-center items-center h-64 text-violet-500">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : isError ? (
            <div className="flex justify-center items-center h-64 text-red-400">
              Failed to load fees.
            </div>
          ) : filteredFees.length === 0 ? (
            <div className="flex justify-center items-center h-64 text-neutral-500 dark:text-neutral-400">
              No fee records found.
            </div>
          ) : (
            <table className="w-full text-left text-sm text-neutral-400 dark:text-neutral-400 min-w-[700px]">
              <thead className="text-xs uppercase bg-neutral-50 dark:bg-neutral-950/50 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
                <tr>
                  <th className="px-6 py-4 font-medium">Student Name</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Due Date</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 text-right font-medium">Payment Link / Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFees.map((fee) => (
                  <tr key={fee.id} className="border-b border-neutral-200 dark:border-neutral-800/50 hover:bg-neutral-100 dark:hover:bg-neutral-800/20 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-neutral-900 dark:text-white">{fee.students?.first_name} {fee.students?.last_name}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-neutral-900 dark:text-white">
                      ₹{fee.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">{new Date(fee.due_date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      {fee.status === 'paid' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Paid
                        </span>
                      )}
                      {fee.status === 'unpaid' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          <Clock className="w-3 h-3 mr-1" /> Pending
                        </span>
                      )}
                      {fee.status === 'overdue' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
                          <Clock className="w-3 h-3 mr-1" /> Overdue
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {fee.status === 'paid' ? (
                        <span className="text-neutral-500 dark:text-neutral-400 text-xs">Paid on {fee.paid_date ? new Date(fee.paid_date).toLocaleDateString() : 'N/A'}</span>
                      ) : (
                        <div className="flex justify-end gap-2 items-center">
                          {fee.razorpay_link ? (
                            <a href={fee.razorpay_link} target="_blank" rel="noopener noreferrer" className="flex items-center text-xs text-blue-400 hover:text-blue-300 transition-colors bg-blue-500/10 px-2 py-1 rounded">
                              <LinkIcon className="w-3 h-3 mr-1" />
                              Copy Link
                            </a>
                          ) : (
                            <button 
                              onClick={async () => {
                                try {
                                  const res = await fetch('http://localhost:8000/generate-fee-link', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ fee_id: fee.id })
                                  });
                                  if (!res.ok) throw new Error("Failed to generate link");
                                  window.location.reload();
                                } catch (e) {
                                  alert("Could not generate Razorpay link. Is the python bot running?");
                                }
                              }}
                              className="flex items-center text-xs text-violet-400 hover:text-violet-300 transition-colors bg-violet-500/10 px-2 py-1 rounded"
                            >
                              <LinkIcon className="w-3 h-3 mr-1" />
                              Generate Link
                            </button>
                          )}
                          <button className="p-1.5 text-neutral-400 dark:text-neutral-400 hover:text-emerald-400 hover:bg-emerald-400/10 rounded-lg transition-colors" title="Send WhatsApp Reminder">
                            <Send className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
