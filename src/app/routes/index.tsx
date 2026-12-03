import { Routes, Route } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { ProductExperience } from '@/features/product/components/ProductExperience';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<ProductExperience />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

function AboutPage() {
  return (
    <div className="about-page section-shell">
      <span className="eyebrow">L’idée derrière la sélection</span>
      <h1>Le sport, à votre façon.</h1>
      <p>Decathlon Smart Description vous aide à découvrir des équipements adaptés à votre pratique, avec des informations claires sur leur conception et leur durée de vie.</p>
      <a className="hero-cta" href="/#catalog">Découvrir la sélection <span aria-hidden="true">↗</span></a>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="not-found-page section-shell">
      <span className="eyebrow">Oups, hors-piste</span>
      <h1>404</h1>
      <p>Cette page n’existe pas (encore).</p>
      <a className="hero-cta" href="/">Retour à l’accueil <span aria-hidden="true">↗</span></a>
    </div>
  );
}