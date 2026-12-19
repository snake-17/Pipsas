import { useState } from "react";
import "./App.css";
import { AuthPanel } from "./components/AuthPanel";
import { Header, type ActivePage } from "./components/Header";
import { useCart } from "./context/CartContext";
import { CartProvider } from "./context/CartProvider";
import { CartPage } from "./pages/CartPage";
import { CatalogPage } from "./pages/CatalogPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { OrderHistoryPage } from "./pages/OrderHistoryPage";
import { PaymentPage } from "./pages/PaymentPage";

function AppShell() {
  const [activePage, setActivePage] = useState<ActivePage>("catalog");
  const { authModalOpen, authPrompt, login, closeAuth } = useCart();

  const isCheckoutFlow = activePage === "checkout" || activePage === "payment";

  return (
    <div className="app-shell">
      {!isCheckoutFlow && (
        <Header activePage={activePage} onNavigate={setActivePage} />
      )}

      <main>
        {activePage === "catalog" && <CatalogPage />}

        {activePage === "cart" && (
          <CartPage
            onBackToCatalog={() => setActivePage("catalog")}
            onGoToCheckout={() => setActivePage("checkout")}
            onGoToPayment={() => setActivePage("payment")}
          />
        )}

        {activePage === "checkout" && (
          <CheckoutPage
            onBackToCart={() => setActivePage("cart")}
            onCheckoutSuccess={() => setActivePage("payment")}
            onGoToCatalog={() => setActivePage("catalog")}
          />
        )}

        {activePage === "payment" && (
          <PaymentPage onGoToCatalog={() => setActivePage("catalog")} />
        )}

        {activePage === "history" && (
          <OrderHistoryPage onBackToCatalog={() => setActivePage("catalog")} />
        )}
      </main>

      {authModalOpen && (
        <AuthPanel
          promptMessage={authPrompt}
          onAuthenticated={login}
          onClose={closeAuth}
        />
      )}

      {!isCheckoutFlow && (
        <footer className="site-footer">
          <div className="container footer-inner">
            <p>Picsas &copy; {new Date().getFullYear()} — Pizzería artesanal</p>
          </div>
        </footer>
      )}
    </div>
  );
}

export function App() {
  return (
    <CartProvider>
      <AppShell />
    </CartProvider>
  );
}

export default App;
