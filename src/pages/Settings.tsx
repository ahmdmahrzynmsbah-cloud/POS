import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { useAppStore } from "@/src/store";
import { Save, Building, FileText, Banknote, Upload, Trash2, ImagePlus } from "lucide-react";

export default function SettingsPage() {
  const tenant = useAppStore(state => state.tenant);
  const setTenant = useAppStore(state => state.setTenant);

  const [formData, setFormData] = useState({
    name: tenant?.name || "",
    logo: tenant?.logo || "",
    currency: tenant?.currency || "SAR",
    taxId: tenant?.taxId || "",
    commercialRegister: tenant?.commercialRegister || "",
    taxRate: tenant?.taxRate || 15,
    taxName: tenant?.taxName || "ضريبة القيمة المضافة",
  });

  const currencies = ["SAR", "EGP", "USD", "EUR", "AED"];

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setTenant(formData);
    // In a real app, make API call here
    alert("تم حفظ الإعدادات بنجاح");
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">الإعدادات العامة</h1>
        <p className="text-slate-500 mt-1">إدارة بيانات الشركة والعملة والضرائب.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="rounded-xl border border-slate-200">
          <CardHeader className="p-5 border-b border-slate-100 flex flex-row items-center gap-2">
            <Building className="w-5 h-5 text-blue-500" />
            <CardTitle className="font-bold text-slate-800">بيانات الشركة</CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">اسم الشركة</label>
              <Input 
                value={formData.name} 
                onChange={(e) => handleChange("name", e.target.value)} 
                placeholder="اسم شركتك"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">شعار الشركة (اللوجو)</label>
              <div className="flex items-start gap-5">
                <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0 relative group">
                  {formData.logo ? (
                    <>
                      <img src={formData.logo} alt="Logo preview" className="w-full h-full object-contain p-2 bg-white" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button 
                          onClick={() => handleChange("logo", "")}
                          className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors shadow-sm"
                          title="إزالة الشعار"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <ImagePlus className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                <div className="flex-1 mt-2">
                  <div className="relative inline-block">
                    <input 
                      type="file"
                      accept="image/*"
                      id="logo-upload"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            handleChange("logo", reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }} 
                    />
                    <label 
                      htmlFor="logo-upload" 
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 hover:text-slate-900 cursor-pointer text-sm font-medium transition-colors shadow-sm"
                    >
                      <Upload className="w-4 h-4" />
                      {formData.logo ? 'تغيير الشعار' : 'اختر صورة للشعار'}
                    </label>
                  </div>
                  <p className="text-xs text-slate-500 mt-3 leading-relaxed max-w-sm">
                    يفضل استخدام صور بصيغة PNG أو JPG بحجم لا يتجاوز 2 ميجابايت وبخلفية شفافة لضمان أفضل ظهور.
                  </p>
                </div>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">السجل التجاري</label>
              <Input 
                value={formData.commercialRegister} 
                onChange={(e) => handleChange("commercialRegister", e.target.value)} 
                placeholder="رقم السجل التجاري"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">الرقم الضريبي</label>
              <Input 
                value={formData.taxId} 
                onChange={(e) => handleChange("taxId", e.target.value)} 
                placeholder="الرقم الضريبي الخاص بالشركة"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-slate-200">
          <CardHeader className="p-5 border-b border-slate-100 flex flex-row items-center gap-2">
            <Banknote className="w-5 h-5 text-emerald-500" />
            <CardTitle className="font-bold text-slate-800">الإعدادات المالية</CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">العملة الأساسية</label>
              <select 
                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                value={formData.currency}
                onChange={(e) => handleChange("currency", e.target.value)}
              >
                {currencies.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">اسم الضريبة</label>
              <Input 
                value={formData.taxName} 
                onChange={(e) => handleChange("taxName", e.target.value)} 
                placeholder="مثال: ضريبة القيمة المضافة"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">نسبة الضريبة الافتراضية (%)</label>
              <Input 
                type="number"
                min="0"
                max="100"
                value={formData.taxRate} 
                onChange={(e) => handleChange("taxRate", Number(e.target.value))} 
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} className="gap-2 px-8">
          <Save className="w-4 h-4" />
          حفظ الإعدادات
        </Button>
      </div>
    </div>
  );
}
