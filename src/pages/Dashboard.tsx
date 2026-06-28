import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { DollarSign, FileText, TrendingUp, Users } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useAppStore } from "@/src/store";
import { Link } from "react-router-dom";

export default function TenantDashboard() {
  const tenant = useAppStore(state => state.tenant);
  const currency = tenant?.currency || "SAR";

  const stats = [
    { name: `إجمالي المبيعات (الشهر)`, value: `24,500 ${currency}`, icon: DollarSign, change: "+15%" },
    { name: "الفواتير غير المدفوعة", value: `8,200 ${currency}`, icon: FileText, change: "5 فواتير" },
    { name: "العملاء النشطين", value: "142", icon: Users, change: "+12" },
    { name: "أرباح تقديرية", value: `18,400 ${currency}`, icon: TrendingUp, change: "+8%" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="rounded-xl border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
            <CardContent className="p-5 flex flex-col gap-1">
              <span className="text-slate-500 text-sm">{stat.name}</span>
              <div className="flex items-end justify-between mt-2">
                <span className="text-2xl font-bold font-mono text-slate-900">{stat.value}</span>
                <span className={cn(
                  "text-xs font-bold",
                  stat.change.startsWith('+') ? "text-emerald-500" : "text-rose-500 font-mono"
                )}>
                  {stat.change}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <Card className="rounded-xl border border-slate-200">
            <CardHeader className="p-5 border-b border-slate-100 flex flex-row justify-between items-center space-y-0">
              <CardTitle className="font-bold text-slate-800">آخر الفواتير الصادرة</CardTitle>
              <Link to="/invoices" className="text-blue-600 text-sm font-bold hover:underline">عرض الكل</Link>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr className="border-b border-slate-100">
                    <th className="p-4 font-medium">رقم الفاتورة</th>
                    <th className="p-4 font-medium">العميل</th>
                    <th className="p-4 font-medium">التاريخ</th>
                    <th className="p-4 font-medium">المبلغ</th>
                    <th className="p-4 font-medium">الحالة</th>
                  </tr>
                </thead>
                <tbody className="text-slate-700">
                  <tr className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-mono text-blue-600">INV-2024-0012</td>
                    <td className="p-4 font-medium">شركة التوريدات العربية</td>
                    <td className="p-4">2024/05/20</td>
                    <td className="p-4 font-mono font-medium">12,450.00 {currency}</td>
                    <td className="p-4"><span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">مدفوعة</span></td>
                  </tr>
                  <tr className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-mono text-blue-600">INV-2024-0013</td>
                    <td className="p-4 font-medium">أحمد محمد عبدالله</td>
                    <td className="p-4">2024/05/19</td>
                    <td className="p-4 font-mono font-medium">3,200.00 {currency}</td>
                    <td className="p-4"><span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">بانتظار الدفع</span></td>
                  </tr>
                  <tr className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-mono text-blue-600">INV-2024-0014</td>
                    <td className="p-4 font-medium">مؤسسة رؤى للحلول</td>
                    <td className="p-4">2024/05/18</td>
                    <td className="p-4 font-mono font-medium">4,100.00 {currency}</td>
                    <td className="p-4"><span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">متأخرة</span></td>
                  </tr>
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-mono text-blue-600">INV-2024-0015</td>
                    <td className="p-4 font-medium">متجر النجوم الحديث</td>
                    <td className="p-4">2024/05/18</td>
                    <td className="p-4 font-mono font-medium">950.00 {currency}</td>
                    <td className="p-4"><span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">مدفوعة</span></td>
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="rounded-xl border border-slate-200 h-full p-5">
            <h2 className="font-bold text-slate-800 mb-4 text-lg">توزيع المصروفات</h2>
            <div className="flex flex-col gap-6">
              <div className="flex justify-between items-center">
                <div className="flex gap-3 items-center">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-sm text-slate-600">رواتب وأجور</span>
                </div>
                <span className="font-mono text-sm font-bold">45%</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex gap-3 items-center">
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  <span className="text-sm text-slate-600">مشتريات مخزون</span>
                </div>
                <span className="font-mono text-sm font-bold">30%</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex gap-3 items-center">
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <span className="text-sm text-slate-600">إيجارات ومرافق</span>
                </div>
                <span className="font-mono text-sm font-bold">15%</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex gap-3 items-center">
                  <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                  <span className="text-sm text-slate-600">تسويق وإعلان</span>
                </div>
                <span className="font-mono text-sm font-bold">10%</span>
              </div>
              
              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="text-xs text-slate-400 mb-2">إجمالي مصروفات الشهر</div>
                <div className="text-xl font-bold font-mono text-slate-900">32,400 {currency}</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
