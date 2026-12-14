import { useState } from 'react';
import { AuthPanel } from './components/AuthPanel';
import { Header, type ActivePage } from './components/Header';
import { useCart } from './context/CartContext';
import { CartProvider } from './context/CartProvider';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import './App.css';

function AppShell() {
  const [activePage, setActivePage] = useState<ActivePage>('catalog');
  const { authModalOpen, authPrompt, login, closeAuth } = useCart();

  return (
    <div className="app-shell">
      <Header activePage={activePage} onNavigate={setActivePage} />

      <main>
        {activePage === 'catalog' ? (
          <CatalogPage />
        ) : (
          <CartPage onBackToCatalog={() => setActivePage('catalog')} />
        )}
      </main>

      {authModalOpen && (
        <AuthPanel
          promptMessage={authPrompt}
          onAuthenticated={login}
          onClose={closeAuth}
        />
      )}

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>Picsas &copy; {new Date().getFullYear()} — Pizzería artesanal</p>
        </div>
      </footer>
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
