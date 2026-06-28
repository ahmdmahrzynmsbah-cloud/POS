import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Users, Building2, CreditCard, Activity } from "lucide-react";

export default function SuperAdminDashboard() {
  const stats = [
    { name: "إجمالي الاشتراكات", value: "145,000 ر.س", icon: CreditCard, change: "+12%" },
    { name: "الشركات (Tenants)", value: "342", icon: Building2, change: "+5" },
    { name: "المستخدمين النشطين", value: "1,204", icon: Users, change: "+18%" },
    { name: "الشركات التجريبية", value: "28", icon: Activity, change: "-2" },
  ];

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">لوحة المشرف العام</h1>
        <p className="text-slate-500 mt-1">نظرة عامة على أداء المنصة والشركات المسجلة.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-slate-500">{stat.name}</p>
                  <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                </div>
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className={stat.change.startsWith('+') ? "text-green-600" : "text-amber-600"}>
                  {stat.change}
                </span>
                <span className="text-slate-500 mr-2">مقارنة بالشهر الماضي</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>أحدث الشركات المنضمة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right text-slate-600">
              <thead className="text-xs uppercase bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-medium">اسم الشركة</th>
                  <th className="px-6 py-4 font-medium">الخطة</th>
                  <th className="px-6 py-4 font-medium">الحالة</th>
                  <th className="px-6 py-4 font-medium">تاريخ الانضمام</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="px-6 py-4 font-medium text-slate-900">مؤسسة قمة الإنجاز</td>
                  <td className="px-6 py-4">Pro</td>
                  <td className="px-6 py-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">نشط</span></td>
                  <td className="px-6 py-4">2026-06-27</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="px-6 py-4 font-medium text-slate-900">شركة الأفق الحديثة</td>
                  <td className="px-6 py-4">Enterprise</td>
                  <td className="px-6 py-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">نشط</span></td>
                  <td className="px-6 py-4">2026-06-25</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="px-6 py-4 font-medium text-slate-900">مخابز السنابل</td>
                  <td className="px-6 py-4">Basic</td>
                  <td className="px-6 py-4"><span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">تجريبي</span></td>
                  <td className="px-6 py-4">2026-06-23</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
