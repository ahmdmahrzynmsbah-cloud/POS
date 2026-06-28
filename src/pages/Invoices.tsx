import { useState } from "react";
import { Plus, Search, FileText } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Card, CardContent } from "@/src/components/ui/card";
import { cn } from "@/src/lib/utils";
import { Link } from "react-router-dom";
import { useAppStore } from "@/src/store";

export default function InvoicesPage() {
  const tenant = useAppStore(state => state.tenant);
  const currency = tenant?.currency || "SAR";
  
  const [search, setSearch] = useState("");

  const invoices = [
    { id: "INV-001", customer: "شركة الأمل", amount: 1500, date: "2026-06-25", status: "PAID" },
    { id: "INV-002", customer: "مؤسسة التقنية", amount: 3200, date: "2026-06-26", status: "PENDING" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">إدارة الفواتير</h1>
          <p className="text-slate-500 mt-1">قم بإنشاء وإدارة فواتير عملائك بسهولة.</p>
        </div>
        <Link to="/invoices/new">
          <Button className="gap-2">
            <Plus className="w-5 h-5" />
            فاتورة جديدة
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="p-4 border-b border-slate-100">
            <div className="relative max-w-sm">
              <Search className="absolute right-3 top-2.5 h-5 w-5 text-slate-400" />
              <Input
                placeholder="ابحث برقم الفاتورة أو العميل..."
                className="pr-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right text-slate-600">
              <thead className="text-xs uppercase bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-medium">رقم الفاتورة</th>
                  <th className="px-6 py-4 font-medium">العميل</th>
                  <th className="px-6 py-4 font-medium">التاريخ</th>
                  <th className="px-6 py-4 font-medium">المبلغ (الإجمالي)</th>
                  <th className="px-6 py-4 font-medium">الحالة</th>
                  <th className="px-6 py-4 font-medium text-left">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono font-medium text-blue-600">{inv.id}</td>
                    <td className="px-6 py-4 font-medium">{inv.customer}</td>
                    <td className="px-6 py-4">{inv.date}</td>
                    <td className="px-6 py-4 font-mono font-medium text-slate-900">{inv.amount} {currency}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-semibold",
                        inv.status === "PAID" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                      )}>
                        {inv.status === "PAID" ? "مدفوعة" : "بانتظار الدفع"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-left">
                      <Link to={`/invoice/public/${inv.id}`}>
                        <Button variant="ghost" size="sm" className="text-slate-500 hover:text-blue-600">
                          <FileText className="w-4 h-4 ml-1" />
                          عرض
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                      لا توجد فواتير حالياً.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
// Note: missing cn import, will fix inside App or component
