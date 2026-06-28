import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import TenantLayout from "./components/layout/TenantLayout";
import InvoicesPage from "./pages/Invoices";
import InvoiceCreator from "./pages/InvoiceCreator";
import PublicInvoice from "./pages/PublicInvoice";
import SuperAdminDashboard from "./pages/SuperAdmin";
import TenantDashboard from "./pages/Dashboard";
import InventoryPage from "./pages/Inventory";
import SettingsPage from "./pages/Settings";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        {/* Tenant Routes */}
        <Route path="/dashboard" element={<TenantLayout><TenantDashboard /></TenantLayout>} />
        <Route path="/invoices" element={<TenantLayout><InvoicesPage /></TenantLayout>} />
        <Route path="/invoices/new" element={<TenantLayout><InvoiceCreator /></TenantLayout>} />
        <Route path="/inventory" element={<TenantLayout><InventoryPage /></TenantLayout>} />
        <Route path="/customers" element={<TenantLayout><div className="text-2xl font-bold">العملاء (قريباً)</div></TenantLayout>} />
        <Route path="/settings" element={<TenantLayout><SettingsPage /></TenantLayout>} />
        
        {/* Super Admin Routes */}
        <Route path="/super-admin" element={<div className="min-h-screen bg-slate-50 p-8"><SuperAdminDashboard /></div>} />
        
        {/* Public Routes */}
        <Route path="/invoice/public/:token" element={<PublicInvoice />} />
      </Routes>
    </BrowserRouter>
  );
}
