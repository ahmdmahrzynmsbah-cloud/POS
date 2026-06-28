import { useState, useRef, useEffect } from "react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Trash, Save, Send, Search, ScanLine, FileText, Smartphone, CheckCircle, Percent, Plus, Minus, User, CreditCard, Banknote, Wallet, Printer } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useAppStore, InventoryItem } from "@/src/store";

interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  discount: number;
}

export default function InvoiceCreator() {
  const tenant = useAppStore(state => state.tenant);
  const inventory = useAppStore(state => state.inventory);
  const currency = tenant?.currency || "SAR";
  const taxName = tenant?.taxName || "ضريبة القيمة المضافة";
  const defaultTaxRate = tenant?.taxRate || 15;

  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [globalDiscount, setGlobalDiscount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>("نقدي");
  
  // Product Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [scannerActive, setScannerActive] = useState(true);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Auto-add product when barcode is exactly matched
  useEffect(() => {
    if (searchQuery.length >= 3) {
      const exactBarcodeMatch = inventory.find(p => p.barcode === searchQuery);
      if (exactBarcodeMatch) {
        addProductToInvoice(exactBarcodeMatch);
        setSearchQuery("");
        setShowDropdown(false);
      }
    }
  }, [searchQuery, inventory]);

  const addProductToInvoice = (product: InventoryItem) => {
    const existingItemIndex = items.findIndex(item => item.name === product.name);
    if (existingItemIndex >= 0) {
      const newItems = [...items];
      newItems[existingItemIndex].quantity += 1;
      setItems(newItems);
    } else {
      setItems([
        ...items,
        { 
          id: Date.now().toString(), 
          name: product.name, 
          quantity: 1, 
          unitPrice: product.sellPrice, 
          taxRate: defaultTaxRate, 
          discount: 0 
        }
      ]);
    }
    // Clear search
    setSearchQuery("");
    setShowDropdown(false);
    
    // Maintain focus if scanner active
    if (scannerActive && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  const filteredProducts = inventory.filter(p => 
    p.name.includes(searchQuery) || 
    p.barcode.includes(searchQuery) || 
    p.brand.includes(searchQuery)
  );

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice) - item.discount, 0);
  const totalTax = items.reduce((sum, item) => {
    const itemSub = (item.quantity * item.unitPrice) - item.discount;
    return sum + (itemSub * (item.taxRate / 100));
  }, 0);
  
  // Apply global discount if percentage
  const totalBeforeGlobalDiscount = subtotal + totalTax;
  const discountAmount = totalBeforeGlobalDiscount * (globalDiscount / 100);
  const total = totalBeforeGlobalDiscount - discountAmount;

  const handlePrint = () => {
    window.print();
  };

  // Create QR Code payload (compressed to fit in a URL safely)
  const invoiceDataForQR = {
    c: tenant?.name || "اسم الشركة",
    t: total,
    d: new Date().toISOString().split('T')[0],
    i: items.map(item => ({ n: item.name, p: item.unitPrice, q: item.quantity }))
  };
  const qrPayload = encodeURIComponent(btoa(encodeURIComponent(JSON.stringify(invoiceDataForQR))));
  const qrUrl = `${window.location.origin}/invoice/public/${qrPayload}`;

  return (
    <>
    <div className="flex flex-col lg:flex-row gap-6 max-w-[1400px] mx-auto min-h-[85vh] print:hidden">
      
      {/* Left Area: POS & Cart */}
      <div className="flex-1 flex flex-col gap-6">
        
        {/* Header / Search */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-12 h-12 bg-slate-900 text-white rounded-xl flex items-center justify-center shadow-md">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">نقطة البيع</h1>
              <p className="text-xs text-slate-500 font-medium mt-0.5">قم بمسح الباركود أو ابحث عن المنتجات</p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:max-w-xl">
            <div className="relative w-full flex-1">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input 
                ref={searchInputRef}
                placeholder="ابحث بالاسم أو الباركود..." 
                className="pr-12 h-12 w-full text-base rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-slate-900 transition-all shadow-inner"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowDropdown(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const exactMatch = inventory.find(p => p.barcode === searchQuery);
                    if (exactMatch) {
                      addProductToInvoice(exactMatch);
                    }
                  }
                }}
                onFocus={() => setShowDropdown(true)}
                onClick={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
              />
              {showDropdown && (
                <div className="absolute z-20 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl max-h-[400px] overflow-auto">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map(product => (
                      <div 
                        key={product.id}
                        className="p-3 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer flex justify-between items-center group"
                        onMouseDown={(e) => {
                          // Use onMouseDown instead of onClick because onBlur fires before onClick
                          e.preventDefault();
                          addProductToInvoice(product);
                        }}
                      >
                        <div>
                          <div className="font-bold text-slate-800 text-sm group-hover:text-slate-900">{product.name}</div>
                          <div className="text-xs text-slate-500 mt-1">{product.brand} - {product.barcode}</div>
                        </div>
                        <div className="font-mono font-bold text-slate-900 text-base bg-white px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm group-hover:scale-105 transition-transform">
                          {product.sellPrice} <span className="text-xs font-sans">{currency}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center text-slate-500 font-medium text-sm">
                      لا توجد منتجات مطابقة للبحث
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <button 
              className={`h-12 w-12 flex items-center justify-center rounded-xl transition-all shadow-sm shrink-0 ${
                scannerActive 
                ? 'bg-slate-900 text-white ring-2 ring-slate-900/20' 
                : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'
              }`}
              onClick={() => {
                setScannerActive(!scannerActive);
                if (!scannerActive) searchInputRef.current?.focus();
              }}
              title="تفعيل/إيقاف القارئ"
            >
              <ScanLine className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-2 overflow-hidden flex flex-col">
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 opacity-50">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">السلة فارغة</h3>
              <p className="text-slate-500 max-w-xs text-sm">قم بالبحث عن المنتجات أو استخدم قارئ الباركود لإضافة عناصر إلى الفاتورة.</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-2 space-y-2 pr-1">
              {items.map((item, index) => (
                <div key={item.id} className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-between shadow-sm hover:shadow transition-shadow group relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-900"></div>
                  
                  <div className="flex-1 flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-slate-400">#{index + 1}</span>
                    <h4 className="text-sm font-bold text-slate-800">{item.name}</h4>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <div className="flex items-center gap-1.5">
                        <span>السعر:</span>
                        <Input type="number" min="0" value={item.unitPrice} onChange={e => updateItem(item.id, "unitPrice", Number(e.target.value))} className="h-7 w-20 bg-slate-50 font-mono text-center font-bold text-slate-700 text-xs px-1" />
                      </div>
                      <div className="w-px h-3 bg-slate-200"></div>
                      <span className="font-mono">{item.taxRate}% ضريبة</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    {/* Quantity Control */}
                    <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                      <button 
                        onClick={() => updateItem(item.id, "quantity", Math.max(1, item.quantity - 1))}
                        className="w-8 h-8 flex items-center justify-center bg-white rounded-md text-slate-600 hover:text-slate-900 hover:shadow-sm transition-all"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center font-bold text-sm text-slate-800">{item.quantity}</span>
                      <button 
                        onClick={() => updateItem(item.id, "quantity", item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center bg-white rounded-md text-slate-600 hover:text-slate-900 hover:shadow-sm transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Item Total */}
                    <div className="text-left w-24">
                      <div className="text-lg font-black text-slate-900 font-mono tracking-tight">
                        {((item.quantity * item.unitPrice) * (1 + item.taxRate/100)).toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">الإجمالي شامل الضريبة</div>
                    </div>

                    <button 
                      onClick={() => removeItem(item.id)}
                      className="w-9 h-9 flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Area: Premium Checkout Panel */}
      <div className="w-full lg:w-[380px] bg-slate-950 rounded-[2rem] shadow-2xl flex flex-col text-slate-300 overflow-hidden relative">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="p-6 pb-5 flex-1 flex flex-col z-10">
          
          <div className="flex items-center gap-2.5 mb-6 text-white">
            <CheckCircle className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-bold tracking-wide">ملخص الدفع</h2>
          </div>

          {/* Customer Details - Dark Variant */}
          <div className="space-y-3 mb-6">
            <div className="relative group">
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-400 transition-colors">
                <User className="w-4 h-4" />
              </div>
              <input 
                type="text" 
                placeholder="اسم العميل (اختياري)" 
                value={customerName} 
                onChange={e => setCustomerName(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-800 focus:border-blue-500/50 focus:bg-slate-900 rounded-xl py-3 pr-9 pl-4 text-sm text-white placeholder-slate-600 outline-none transition-all"
              />
            </div>
            <div className="relative group">
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-400 transition-colors">
                <Smartphone className="w-4 h-4" />
              </div>
              <input 
                type="text" 
                placeholder="رقم الجوال (اختياري)" 
                value={customerPhone} 
                onChange={e => setCustomerPhone(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-800 focus:border-blue-500/50 focus:bg-slate-900 rounded-xl py-3 pr-9 pl-4 text-sm text-white placeholder-slate-600 outline-none transition-all direction-ltr text-right font-mono"
              />
            </div>
          </div>

          <div className="h-px bg-slate-800/50 w-full mb-6"></div>

          {/* Calculations */}
          <div className="space-y-3 mb-6 flex-1 text-sm">
            <div className="flex justify-between items-center text-slate-400">
              <span className="font-medium">المجموع الفرعي</span>
              <span className="font-mono text-base text-white">{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span className="font-medium">{taxName}</span>
              <span className="font-mono text-base text-white">{totalTax.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between items-center bg-slate-900/50 p-2.5 rounded-xl border border-slate-800/50 mt-3">
              <span className="text-slate-400 font-medium flex items-center gap-1.5 text-sm">
                <Percent className="w-3.5 h-3.5" />
                نسبة الخصم
              </span>
              <div className="flex items-center w-20 relative">
                <input 
                  type="number" 
                  min="0" 
                  max="100" 
                  value={globalDiscount} 
                  onChange={e => setGlobalDiscount(Number(e.target.value))}
                  className="w-full bg-slate-800 text-white font-mono text-center font-bold text-sm rounded-lg py-1.5 pl-5 pr-1 outline-none focus:ring-1 focus:ring-blue-500/50"
                />
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-bold">%</span>
              </div>
            </div>
            
            {discountAmount > 0 && (
              <div className="flex justify-between items-center text-rose-400 font-medium mt-2 px-2 text-sm">
                <span>قيمة الخصم المستقطعة</span>
                <span className="font-mono">- {discountAmount.toFixed(2)}</span>
              </div>
            )}
          </div>
          
          {/* Total Display */}
          <div className="bg-slate-900 rounded-3xl p-5 mb-6 border border-slate-800 shadow-inner flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
            <span className="text-slate-400 font-bold mb-1 text-sm">الإجمالي المطلوب</span>
            <div className="flex items-baseline gap-2 text-white">
              <span className="text-4xl font-black font-mono tracking-tighter">{total.toFixed(2)}</span>
              <span className="text-base font-bold text-slate-500">{currency}</span>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="grid grid-cols-3 gap-2.5 mb-6">
            {[
              { id: 'نقدي', icon: Banknote },
              { id: 'بطاقة', icon: CreditCard },
              { id: 'تحويل', icon: Wallet },
            ].map(method => (
              <button
                key={method.id}
                onClick={() => setPaymentMethod(method.id)}
                className={`flex flex-col items-center justify-center gap-1.5 py-3 rounded-xl font-bold text-sm transition-all ${
                  paymentMethod === method.id 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-900/50 scale-[1.02]' 
                  : 'bg-slate-900/50 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <method.icon className="w-5 h-5" />
                {method.id}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2.5">
            <Button onClick={handlePrint} className="w-full h-14 rounded-xl bg-white text-slate-950 hover:bg-slate-100 hover:scale-[1.02] transition-transform text-base font-black gap-2">
              <Printer className="w-5 h-5" />
              إصدار وطباعة الفاتورة
            </Button>
            <Button onClick={() => alert("تم حفظ الفاتورة كمسودة بنجاح")} variant="ghost" className="w-full h-12 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 font-bold gap-2 text-sm">
              <Save className="w-4 h-4" />
              حفظ كمسودة
            </Button>
          </div>

        </div>
      </div>

    </div>

    {/* Thermal Receipt Print Area */}
    <div className="hidden print:block w-full max-w-[80mm] mx-auto bg-white text-black font-sans text-sm p-4" dir="rtl">
      {/* Logo / Company Name */}
      <div className="text-center mb-4">
        {tenant?.logo ? (
          <img src={tenant.logo} alt="Logo" className="w-16 h-16 object-contain mx-auto mb-2 grayscale" />
        ) : null}
        <h2 className="font-bold text-lg">{tenant?.name || "اسم الشركة"}</h2>
        {tenant?.taxId && <p>الرقم الضريبي: {tenant.taxId}</p>}
        {tenant?.commercialRegister && <p>س.ت: {tenant.commercialRegister}</p>}
        <p className="mt-1">فاتورة ضريبية مبسطة</p>
      </div>

      <div className="border-t border-dashed border-black my-2"></div>
      
      <div className="mb-2 space-y-1 text-xs">
        <p>التاريخ: {new Date().toLocaleDateString('ar-SA')} {new Date().toLocaleTimeString('ar-SA')}</p>
        {customerName && <p>العميل: {customerName}</p>}
        {customerPhone && <p>الهاتف: {customerPhone}</p>}
      </div>

      <div className="border-t border-dashed border-black my-2"></div>

      <table className="w-full text-right mb-2 text-xs">
        <thead>
          <tr className="border-b border-black">
            <th className="py-1">الصنف</th>
            <th className="py-1 w-8 text-center">الكمية</th>
            <th className="py-1 w-16 text-left">السعر</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={idx}>
              <td className="py-1 font-bold">{item.name}</td>
              <td className="py-1 text-center">{item.quantity}</td>
              <td className="py-1 text-left">{((item.quantity * item.unitPrice) * (1 + item.taxRate/100)).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-dashed border-black my-2"></div>

      <div className="space-y-1 font-bold text-sm">
        <div className="flex justify-between">
          <span>الإجمالي (شامل الضريبة)</span>
          <span>{total.toFixed(2)} {currency}</span>
        </div>
        {discountAmount > 0 && (
          <div className="flex justify-between font-normal text-xs">
            <span>الخصم</span>
            <span>- {discountAmount.toFixed(2)} {currency}</span>
          </div>
        )}
        <div className="flex justify-between text-xs font-normal">
          <span>طريقة الدفع</span>
          <span>{paymentMethod}</span>
        </div>
      </div>

      <div className="border-t border-dashed border-black my-2"></div>

      <div className="flex flex-col items-center justify-center mt-4">
        <QRCodeSVG value={qrUrl} size={150} />
        <p className="text-xs text-center mt-3 font-bold">امسح الرمز لعرض تفاصيل الفاتورة</p>
      </div>
    </div>
    </>
  );
}


