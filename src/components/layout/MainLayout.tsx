import { Outlet, Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

export function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-50">
        <nav className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-primary-500">
            <ShoppingBag className="h-6 w-6" />
            <span>Decathlon Smart Description</span>
          </Link>
          <div className="flex items-center gap-6">
            <Link to="/" className="text-neutral-700 hover:text-primary-500 transition-colors">
              Home
            </Link>
            <Link to="/about" className="text-neutral-700 hover:text-primary-500 transition-colors">
              About
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-neutral-900 text-neutral-300 py-8">
        <div className="container mx-auto px-4 text-center">
          <p>Nuit de l&apos;Info 2026 - Decathlon Smart Description</p>
        </div>
      </footer>
    </div>
  );
}