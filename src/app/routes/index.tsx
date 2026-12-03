import { Routes, Route } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

function HomePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-4">Decathlon Smart Description</h1>
      <p className="text-neutral-600">
        Welcome to the Nuit de l&apos;Info 2026 project
      </p>
    </div>
  );
}

function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-4">About</h1>
      <p className="text-neutral-600">
        This is the about page for our project.
      </p>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="container mx-auto px-4 py-8 text-center">
      <h1 className="text-6xl font-bold mb-4">404</h1>
      <p className="text-neutral-600">Page not found</p>
    </div>
  );
}