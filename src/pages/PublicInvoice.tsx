import { useParams } from "react-router-dom";
import { useRef, useState } from "react";
import { Card, CardContent } from "@/src/components/ui/card";
import { Printer, Download, CheckCircle2, Send, Loader2 } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { useAppStore } from "@/src/store";
import { QRCodeCanvas } from "qrcode.react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export default function PublicInvoice() {
  const { token } = useParams();
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  
  const tenant = useAppStore(state => state.tenant);
  const companyName = tenant?.name || "مؤسسة الابتكار التقني";
  const taxId = tenant?.taxId || "300123456789012";
  const cr = tenant?.commercialRegister || "";
  const currency = tenant?.currency || "SAR";
  const taxName = tenant?.taxName || "ضريبة القيمة المضافة";
  const logo = tenant?.logo;

  // In a real app, we'd fetch the invoice data using this token from our Express API or Firebase directly.
  let decodedInvoice = null;
  if (token && !token.startsWith('inv-')) {
    try {
      const jsonStr = decodeURIComponent(atob(decodeURIComponent(token)));
      const data = JSON.parse(jsonStr);
      decodedInvoice = {
        id: "INV-" + Math.floor(Math.random() * 1000000),
        date: data.d || new Date().toISOString().split('T')[0],
        dueDate: data.d || new Date().toISOString().split('T')[0],
        status: "PAID",
        companyName: data.c,
        customer: {
          name: "عميل الفاتورة",
          taxId: ""
        },
        items: data.i.map((item: any) => ({
          name: item.n,
          qty: item.q,
          price: item.p,
          taxRate: 15 // Assuming 15% default for simplicity
        }))
      };
    } catch (e) {
      // Not a valid encoded payload, fallback to mock
    }
  }

  const invoice = decodedInvoice || {
    id: token || "INV-2026-0089",
    date: "2026-06-27",
    dueDate: "2026-07-27",
    status: "PAID",
    companyName: companyName,
    customer: {
      name: "شركة الأفق الحديثة",
      taxId: "300987654321012"
    },
    items: [
      { name: "رخصة نظام المحاسبة (سنوي)", qty: 1, price: 5000, taxRate: 15 },
      { name: "إعداد وتدريب", qty: 10, price: 200, taxRate: 15 }
    ]
  };

  const currentCompanyName = invoice.companyName || companyName;

  const subtotal = invoice.items.reduce((sum, item) => sum + (item.qty * item.price), 0);
  const tax = invoice.items.reduce((sum, item) => sum + (item.qty * item.price * (item.taxRate / 100)), 0);
  const total = subtotal + tax;

  const shareToWhatsApp = () => {
    const text = `تحية طيبة،\nمرفق لكم فاتورة ضريبية برقم ${invoice.id} من ${currentCompanyName}.\nالإجمالي: ${total.toFixed(2)} ${currency}\n\nيمكنكم عرض وتحميل الفاتورة والتأكد من صحتها عبر الرابط التالي:\n${window.location.href}\n\nشكراً لتعاملكم معنا.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const downloadPDF = async () => {
    if (!invoiceRef.current) return;
    setIsGeneratingPdf(true);
    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`فاتورة_${invoice.id}.pdf`);
    } catch (error) {
      console.error("Error generating PDF", error);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 flex items-start justify-center" dir="rtl">
      <div className="w-full max-w-3xl space-y-4">
        
        {/* Actions Bar - Hidden when printing */}
        <div className="print:hidden flex flex-wrap justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 text-green-600 font-medium bg-green-50 px-3 py-1.5 rounded-full">
            <CheckCircle2 className="w-5 h-5" />
            الفاتورة مدفوعة
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2 text-green-600 hover:text-green-700 hover:bg-green-50" onClick={shareToWhatsApp}>
              <Send className="w-4 h-4" />
              واتساب
            </Button>
            <Button variant="outline" className="gap-2" onClick={() => window.print()}>
              <Printer className="w-4 h-4" />
              طباعة
            </Button>
            <Button className="gap-2" onClick={downloadPDF} disabled={isGeneratingPdf}>
              {isGeneratingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {isGeneratingPdf ? 'جاري التحميل...' : 'تحميل PDF'}
            </Button>
          </div>
        </div>

        {/* Invoice Paper */}
        <div ref={invoiceRef}>
          <Card className="shadow-lg border-0 bg-white">
            <CardContent className="p-8 md:p-12 space-y-8 text-slate-900">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-slate-200 pb-8">
              <div className="flex gap-4 items-start">
                {logo ? (
                  <img src={logo} alt="Company Logo" className="w-20 h-20 object-contain rounded-xl bg-slate-50 border border-slate-100 p-2" />
                ) : (
                  <div className="w-20 h-20 bg-blue-500 rounded-xl flex items-center justify-center font-bold text-4xl text-white">
                    {currentCompanyName.charAt(0)}
                  </div>
                )}
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{currentCompanyName}</h1>
                  <div className="text-slate-500 mt-2 space-y-1 text-sm">
                    {taxId && <p>الرقم الضريبي: <span className="font-mono">{taxId}</span></p>}
                    {cr && <p>السجل التجاري: <span className="font-mono">{cr}</span></p>}
                  </div>
                </div>
              </div>
              <div className="text-left space-y-1">
                <h2 className="text-4xl font-light text-slate-300">فاتورة ضريبية</h2>
                <p className="font-mono text-lg font-medium">{invoice.id}</p>
                <p className="text-sm text-slate-500">تاريخ الإصدار: {invoice.date}</p>
              </div>
            </div>

            {/* Customer */}
            <div className="bg-slate-50 p-6 rounded-lg border border-slate-100">
              <h3 className="text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wider">فاتورة إلى</h3>
              <p className="text-lg font-medium">{invoice.customer.name}</p>
              <p className="text-slate-600 text-sm mt-1">الرقم الضريبي: <span className="font-mono">{invoice.customer.taxId}</span></p>
            </div>

            {/* Items */}
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-sm text-right">
                <thead className="bg-slate-50 text-slate-600 font-medium">
                  <tr>
                    <th className="px-4 py-3">الوصف</th>
                    <th className="px-4 py-3 w-20">الكمية</th>
                    <th className="px-4 py-3 w-32">سعر الوحدة</th>
                    <th className="px-4 py-3 w-24">الضريبة %</th>
                    <th className="px-4 py-3 w-32">المجموع</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {invoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-4">{item.name}</td>
                      <td className="px-4 py-4">{item.qty}</td>
                      <td className="px-4 py-4 font-mono">{item.price.toFixed(2)}</td>
                      <td className="px-4 py-4">{item.taxRate}%</td>
                      <td className="px-4 py-4 font-mono font-medium">{(item.qty * item.price * (1 + item.taxRate/100)).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="flex justify-between items-end pt-4">
              <div className="flex-1">
                <div className="w-32 h-32 border border-slate-200 rounded-xl p-2 bg-white">
                   <QRCodeCanvas value={window.location.href} size={110} />
                </div>
              </div>
              <div className="w-full max-w-sm space-y-3">
                <div className="flex justify-between text-slate-600">
                  <span>المجموع الفرعي</span>
                  <span className="font-mono">{subtotal.toFixed(2)} {currency}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{taxName}</span>
                  <span className="font-mono">{tax.toFixed(2)} {currency}</span>
                </div>
                <div className="h-px bg-slate-200 w-full my-2"></div>
                <div className="flex justify-between text-xl font-bold text-slate-900">
                  <span>الإجمالي</span>
                  <span className="font-mono">{total.toFixed(2)} {currency}</span>
                </div>
              </div>
            </div>

            {/* Print specific CSS */}
            <style>{`
              @media print {
                body { background: white; }
                .print\\:hidden { display: none !important; }
                .shadow-lg { box-shadow: none !important; }
              }
            `}</style>
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  );
}
