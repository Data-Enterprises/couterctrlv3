// Redux
import { store } from "./store";

// Utils
import { createRoot } from "react-dom/client";
import { armPageCalls } from "./utils/pageCalls.ts";
import { armSessionGuard } from "./utils/sessionGuard.ts";
import "./index.css";
import "./fonts.css";

// Components
import { StrictMode } from "react";
import { Provider } from "react-redux";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import ErrorBoundary from "./components/ErrorBoundary.tsx";
import App from "./App.tsx";
import Home from "./pages/home/Home.tsx";
import CouponSales from "./pages/couponSales/CouponSales.tsx";
import Categories from "./pages/categories/Categories.tsx";
import Vendors from "./pages/vendors/Vendors.tsx";
import InventorySubDept from "./pages/inventory/InventorySubDept.tsx";
import InventoryVendor from "./pages/inventory/InventoryVendor.tsx";
import ItemReport from "./pages/itemReport/ItemReport.tsx";
import Invoices from "./pages/invoices/Invoices.tsx";
import LpActions from "./pages/lpActions/LpActions.tsx";
import SalesTracker from "./pages/salesTracker/SalesTracker.tsx";
import ExportBuilder from "./pages/exportBuilder/ExportBuilder.tsx";
import UpcScanner from "./pages/upcScanner/UpcScanner.tsx";
// Suggested Weight — commented out for publish; dev-API only (see navigation/categoryPages/comingSoon.ts)
// import Suggested from "./pages/suggested/Suggested.tsx";
// These are all pages that have Legacy versions so the view toggle determines which route to display these pages as
import {
  SalesPage,
  LossPreventionPage,
  OrdersPage,
  CouponsPage,
  ReceiversPage,
  CashiersPage,
  UpcPage,
  ItemLookupPage,
  AdminPage,
  GroupsPage,
  OrganizationPage,
  ForecastPage,
  SubDeptMarginsPage,
  ToastSwitch,
} from "./DevPages.tsx";
import Settings from "./pages/settings/Settings.tsx";
import Dashboard from "./pages/quicksight/Dashboard.tsx";
import Tickets from "./pages/tickets/Tickets.tsx";
import Markdowns from "./pages/markdowns/Markdowns.tsx";
import ItemComps from "./pages/itemComps/ItemComps.tsx";
import Notifications from "./pages/notifications/Notifications.tsx";

// Before the first render, so nothing is missed — a ticket filed about the
// screen somebody is looking at wants every call that drew it.
armPageCalls();
// A 401 from our API means the session is over -- deactivated, or expired.
// Sign out once, instead of letting every call on the page fail on its own.
armSessionGuard(store);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <BrowserRouter>
          <ToastSwitch>
            <Routes>
              <Route path="/" element={<App />}>
                <Route index element={<Home />} />
                <Route path="sales" element={<SalesPage />} />
                <Route path="user-management" element={<OrganizationPage />} />
                <Route
                  path="team"
                  element={<Navigate to="/user-management" replace />}
                />
                <Route
                  path="loss-prevention"
                  element={<LossPreventionPage />}
                />
                <Route path="groups" element={<GroupsPage />} />
                <Route path="settings" element={<Settings />} />
                <Route path="upc-upload" element={<UpcPage />} />
                <Route path="item-lookup" element={<ItemLookupPage />} />
                <Route
                  path="inventory-sub-department"
                  element={<InventorySubDept />}
                />
                <Route path="inventory-vendor" element={<InventoryVendor />} />
                <Route path="item-report" element={<ItemReport />} />
                <Route path="invoices" element={<Invoices />} />
                <Route path="lp-actions" element={<LpActions />} />
                <Route path="sales-tracker" element={<SalesTracker />} />
                <Route path="data-export" element={<ExportBuilder />} />
                {/* Its name until it took the other tables; kept so a
                    bookmark or a saved last_route still lands on it. */}
                <Route
                  path="sales-export"
                  element={<Navigate to="/data-export" replace />}
                />
                <Route path="upc-scanner" element={<UpcScanner />} />
                {/* <Route path="suggested-weight" element={<Suggested />} /> */}
                <Route path="forecasting" element={<ForecastPage />} />
                <Route path="quicksight" element={<Dashboard />} />
                <Route path="receivers" element={<ReceiversPage />} />
                <Route path="coupons" element={<CouponsPage />} />
                <Route path="coupon-sales" element={<CouponSales />} />
                <Route path="categories" element={<Categories />} />
                <Route path="vendors" element={<Vendors />} />
                <Route path="admin" element={<AdminPage />} />
                <Route
                  path="sub-dept-margins"
                  element={<SubDeptMarginsPage />}
                />
                <Route path="cashiers" element={<CashiersPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="tickets" element={<Tickets />} />
                <Route path="markdowns" element={<Markdowns />} />
                <Route path="item-comps" element={<ItemComps />} />
                <Route path="notifications" element={<Notifications />} />
                {/* A last_route saved in user prefs can name a page that no
                    longer exists; land on Sales rather than a blank outlet. */}
                <Route path="*" element={<Navigate to="/sales" replace />} />
              </Route>
            </Routes>
          </ToastSwitch>
        </BrowserRouter>
      </Provider>
    </ErrorBoundary>
  </StrictMode>,
);
