import { useState } from "react";
import { Plus, Search, MapPin, Eye, Printer, Edit, Trash2, LayoutGrid, PackageCheck, X } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { useAppStore } from "@/src/store";
import Barcode from 'react-barcode';

interface InventoryItem {
  id: number;
  barcode: string;
  name: string;
  brand: string;
  compatibleCars: string;
  category: string;
  location: string;
  qty: number;
  buyPrice: number;
  sellPrice: number;
}

export default function InventoryPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("الكل");
  const tenant = useAppStore(state => state.tenant);
  const currency = tenant?.currency || "SAR";

  const inventoryItems = useAppStore(state => state.inventory);
  const setInventoryItems = useAppStore(state => state.setInventory);

  const [categories, setCategories] = useState<string[]>(["عدد", "غيار", "زيوت", "إكسسوارات"]);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  const [barcodeItem, setBarcodeItem] = useState<InventoryItem | null>(null);
  
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);

  const [formData, setFormData] = useState<Omit<InventoryItem, 'id'>>({
    barcode: "",
    name: "",
    brand: "",
    compatibleCars: "",
    category: "عدد",
    location: "غير محدد",
    qty: 1,
    buyPrice: 0,
    sellPrice: 0,
  });

  const generateBarcode = () => {
    return '622' + Math.floor(1000000000 + Math.random() * 9000000000).toString();
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      barcode: generateBarcode(),
      name: "",
      brand: "",
      compatibleCars: "",
      category: categories[0] || "",
      location: "غير محدد",
      qty: 1,
      buyPrice: 0,
      sellPrice: 0,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData(item);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name) {
      alert("الرجاء إدخال اسم المنتج");
      return;
    }

    if (editingItem) {
      setInventoryItems(prev => prev.map(item => item.id === editingItem.id ? { ...formData, id: item.id } : item));
    } else {
      setInventoryItems(prev => [{ ...formData, id: Date.now() }, ...prev]);
    }
    setIsModalOpen(false);
  };

  const confirmDelete = () => {
    if (itemToDelete !== null) {
      setInventoryItems(prev => prev.filter(item => item.id !== itemToDelete));
      setItemToDelete(null);
    }
  };

  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      setCategories([...categories, newCategory.trim()]);
      setNewCategory("");
    }
  };

  const handleDeleteCategory = (cat: string) => {
    setCategories(categories.filter(c => c !== cat));
    if (activeCategory === cat) setActiveCategory("الكل");
  };

  const handlePrintBarcode = (item: InventoryItem) => {
    setBarcodeItem(item);
    setIsBarcodeModalOpen(true);
  };

  const filteredItems = inventoryItems.filter(item => {
    const matchesSearch = item.name.includes(search) || item.barcode.includes(search) || item.brand.includes(search);
    const matchesCategory = activeCategory === "الكل" || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <Button 
          variant="outline" 
          className="gap-2 text-blue-600 hover:text-blue-700 bg-blue-50/50 hover:bg-blue-50 border-blue-200 rounded-full px-6 whitespace-nowrap"
          onClick={() => setIsCategoryModalOpen(true)}
        >
          <LayoutGrid className="w-4 h-4" />
          إدارة الفئات
        </Button>
        <div className="flex items-center bg-slate-100 rounded-full p-1 overflow-x-auto max-w-[60%] hide-scrollbar">
          <button 
            onClick={() => setActiveCategory("الكل")}
            className={`px-6 py-1.5 rounded-full text-sm font-semibold transition-colors whitespace-nowrap ${activeCategory === "الكل" ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
          >
            الكل
          </button>
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-1.5 rounded-full text-sm font-semibold transition-colors whitespace-nowrap ${activeCategory === cat ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Search and Add Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="relative flex-1 w-full">
          <Search className="absolute right-3 top-2.5 h-5 w-5 text-slate-400" />
          <Input
            placeholder="البحث بالاسم، الباركود، الماركة..."
            className="pr-10 rounded-full bg-slate-50 border-slate-200"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full text-sm font-medium whitespace-nowrap">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          قارئ الباركود مستعد
        </div>
        <Button 
          className="gap-2 rounded-full px-6 whitespace-nowrap bg-blue-600 hover:bg-blue-700 text-white"
          onClick={handleOpenAddModal}
        >
          <Plus className="w-5 h-5" />
          إضافة منتج جديد
        </Button>
      </div>

      {/* Main Table Card */}
      <Card className="rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="p-5 border-b border-slate-100 flex flex-row justify-between items-center space-y-0 bg-white">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-blue-600" />
            <CardTitle className="font-bold text-slate-800 text-lg">سجل المنتجات الفعلي بالمستودع</CardTitle>
          </div>
          <div className="text-sm font-medium text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
            متاح: {filteredItems.length} قطعة
          </div>
        </CardHeader>
        <CardContent className="p-0 bg-white overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="text-slate-500 font-semibold border-b border-slate-100 bg-slate-50/50">
              <tr>
                <th className="p-4 whitespace-nowrap">الباركود</th>
                <th className="p-4 whitespace-nowrap">اسم القطعة والماركة</th>
                <th className="p-4 whitespace-nowrap text-center">السيارات المتوافقة</th>
                <th className="p-4 whitespace-nowrap text-center">التصنيف</th>
                <th className="p-4 whitespace-nowrap text-center">مكان التخزين</th>
                <th className="p-4 whitespace-nowrap text-center">الكمية الحالية</th>
                <th className="p-4 whitespace-nowrap text-left">شراء / بيع</th>
                <th className="p-4 whitespace-nowrap text-left">خيارات</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 divide-y divide-slate-50">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="p-4 font-mono font-medium text-slate-900">{item.barcode}</td>
                  <td className="p-4">
                    <div className="font-bold text-slate-800">{item.name}</div>
                    <div className="text-xs text-slate-500 mt-1">{item.brand}</div>
                  </td>
                  <td className="p-4 text-center">
                    {item.compatibleCars ? item.compatibleCars : <span className="text-slate-300">-</span>}
                  </td>
                  <td className="p-4 text-center">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-md text-xs font-semibold inline-block">
                      {item.category}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <MapPin className="w-4 h-4 mb-1" />
                      <span className="text-xs">{item.location}</span>
                    </div>
                  </td>
                  <td className="p-4 text-center font-mono font-bold text-lg text-slate-900">
                    {item.qty}
                  </td>
                  <td className="p-4 text-left font-mono text-sm">
                    <div className="flex flex-col gap-1 items-end">
                      <div className="flex items-center gap-1 text-slate-500">
                        <span className="text-xs font-sans">شراء:</span>
                        <span>{item.buyPrice} {currency}</span>
                      </div>
                      <div className="flex items-center gap-1 text-emerald-600 font-semibold">
                        <span className="text-xs font-sans">بيع:</span>
                        <span>{item.sellPrice} {currency}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-left">
                    <div className="flex items-center justify-end gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="w-8 h-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50" onClick={() => handleOpenEditModal(item)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="w-8 h-8 text-slate-400 hover:text-slate-700 hover:bg-slate-100" onClick={() => handlePrintBarcode(item)}>
                        <Printer className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="w-8 h-8 text-slate-400 hover:text-amber-600 hover:bg-amber-50" onClick={() => handleOpenEditModal(item)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="w-8 h-8 text-slate-400 hover:text-red-600 hover:bg-red-50" onClick={() => setItemToDelete(item.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">{editingItem ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">اسم القطعة</label>
                  <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="اسم القطعة..." />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">الباركود</label>
                  <Input value={formData.barcode} onChange={(e) => setFormData({...formData, barcode: e.target.value})} className="font-mono text-left direction-ltr" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">الماركة / المواصفات</label>
                  <Input value={formData.brand} onChange={(e) => setFormData({...formData, brand: e.target.value})} placeholder="مثال: 2200W APT" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">التصنيف</label>
                  <select 
                    value={formData.category} 
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">السيارات المتوافقة</label>
                  <Input value={formData.compatibleCars} onChange={(e) => setFormData({...formData, compatibleCars: e.target.value})} placeholder="اختياري" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">مكان التخزين</label>
                  <Input value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">الكمية</label>
                  <Input type="number" min="0" value={formData.qty} onChange={(e) => setFormData({...formData, qty: Number(e.target.value)})} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">سعر الشراء ({currency})</label>
                  <Input type="number" min="0" value={formData.buyPrice} onChange={(e) => setFormData({...formData, buyPrice: Number(e.target.value)})} />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">سعر البيع ({currency})</label>
                  <Input type="number" min="0" value={formData.sellPrice} onChange={(e) => setFormData({...formData, sellPrice: Number(e.target.value)})} />
                </div>
              </div>
            </div>
            <div className="p-5 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>إلغاء</Button>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8" onClick={handleSave}>حفظ المنتج</Button>
            </div>
          </div>
        </div>
      )}

      {/* Barcode Modal */}
      {isBarcodeModalOpen && barcodeItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden text-center">
            <div className="flex justify-between items-center p-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">طباعة باركود</h2>
              <button onClick={() => setIsBarcodeModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-8 flex flex-col items-center justify-center bg-white">
              <h3 className="font-bold text-slate-800 mb-4">{barcodeItem.name}</h3>
              <Barcode value={barcodeItem.barcode} format="CODE128" width={2} height={80} displayValue={true} />
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100">
              <Button className="w-full gap-2 bg-blue-600 hover:bg-blue-700 text-white" onClick={() => window.print()}>
                <Printer className="w-4 h-4" />
                طباعة
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Category Management Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">إدارة الفئات</h2>
              <button onClick={() => setIsCategoryModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex gap-2">
                <Input 
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="اسم الفئة الجديدة..."
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                />
                <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleAddCategory}>
                  إضافة
                </Button>
              </div>
              
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {categories.map(cat => (
                  <div key={cat} className="flex justify-between items-center p-3 bg-slate-50 border border-slate-100 rounded-lg">
                    <span className="font-semibold text-slate-700">{cat}</span>
                    <Button variant="ghost" size="icon" className="w-8 h-8 text-slate-400 hover:text-red-600 hover:bg-red-50" onClick={() => handleDeleteCategory(cat)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {categories.length === 0 && (
                  <div className="text-center text-slate-500 py-4">لا توجد فئات حالياً</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete !== null && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden text-center">
            <div className="p-8 space-y-4">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">حذف المنتج</h3>
              <p className="text-slate-500">هل أنت متأكد من رغبتك في حذف هذا المنتج؟ لا يمكن التراجع عن هذا الإجراء.</p>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setItemToDelete(null)}>إلغاء</Button>
              <Button className="flex-1 bg-red-600 hover:bg-red-700 text-white" onClick={confirmDelete}>نعم، احذف</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
