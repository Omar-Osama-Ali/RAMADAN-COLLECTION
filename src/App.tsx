import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { I18nProvider, langFromPath, stripLang } from "./lib/i18n";
import { CartProvider } from "./lib/cart";
import { ToastProvider } from "./components/ui";
import { ScrollManager, Shell } from "./components/Layout";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductPage from "./pages/Product";
import Checkout from "./pages/Checkout";
import NotFound from "./pages/NotFound";
import { About, Contact, Legal } from "./pages/Static";

export default function App() {
  const loc = useLocation();
  const lang = langFromPath(loc.pathname);
  const inner = { ...loc, pathname: stripLang(loc.pathname) };
  return (
    <I18nProvider lang={lang}>
      <ToastProvider>
        <CartProvider>
          <ScrollManager />
          <Shell>
            <Routes location={inner}>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:slug" element={<ProductPage />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<Legal kind="privacy" />} />
              <Route path="/terms" element={<Legal kind="terms" />} />
              <Route path="/refund" element={<Legal kind="refund" />} />
              <Route path="/index.html" element={<Navigate to="/" replace />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Shell>
        </CartProvider>
      </ToastProvider>
    </I18nProvider>
  );
}
