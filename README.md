Decathlon --- Expérience produit 2046
Application web de démonstration d'une expérience produit Decathlon,
avec une présentation produit classique, une lecture simplifiée et une
expérience de lancement/projection à l'horizon 2046.
Prérequis
- Node.js et npm
- Un projet Supabase si vous souhaitez utiliser les données et
  services connectés
Installation
npm install
Configuration
Copiez .env.example vers .env et renseignez les variables Supabase :
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
Ne placez jamais de clé secrète ou de clé fournisseur LLM dans une
variable VITE_* : ces variables sont exposées au navigateur.

L'application attend les variables Supabase au démarrage. Si elles sont
absentes, le client Supabase lève une erreur de configuration.
Lancer le projet en local
npm run dev
Ouvrez l'URL locale affichée par Vite dans le terminal.
Voir les deux expériences de l'interface
Sur la page produit, deux commandes permettent d'accéder aux expériences
:
1. Lecture simplifiée : active la présentation simplifiée du
   produit.
2. Voir le lancement 2046 : lance l'expérience de
   présentation/projection 2046.
Pour voir l'autre changement / la nouvelle expérience, cliquez sur
Voir le lancement 2046 (et non sur Lecture simplifiée). Le bouton
Lecture simplifiée ne fait qu'activer ou quitter le mode de lecture
simplifiée ; il ne lance pas la présentation 2046.

Pour revenir à la page produit, utilisez les commandes de navigation ou
de retour proposées par l'expérience.
Projection produit 2046 (Supabase Edge Function)
La projection générée utilise l'Edge Function Supabase product-vision.

Déployez la fonction :
supabase functions deploy product-vision
Configurez la clé du fournisseur LLM comme secret côté serveur :
supabase secrets set LLM_API_KEY=<your-provider-key>
La fonction utilise par défaut une API compatible avec OpenAI Chat
Completions et le modèle gpt-4o-mini. Vous pouvez remplacer ces
paramètres avec les secrets Supabase LLM_API_URL et LLM_MODEL.

Aucune clé fournisseur LLM ne doit être ajoutée au frontend ou à un
fichier .env sous une variable VITE_*.

Si la fonction n'est pas disponible ou si la configuration Supabase
nécessaire manque côté application, l'interface affiche une projection
illustrative statique.
Scripts disponibles
  Commande                            Description
  npm run dev                       Démarre le serveur de développement
Vite

  npm run build                     Vérifie TypeScript et construit
l'application

  npm run preview                   Sert localement le build de
production

  npm run lint                      Exécute ESLint

  npm run lint:fix                  Corrige automatiquement les
problèmes ESLint compatibles

  npm run type-check                Exécute la vérification TypeScript
npm test                          Lance les tests Vitest
Vérifications avant livraison
npm run type-check
npm run lint
npm test
npm run build
Structure générale
src/
  app/                 # Application, providers et routes
  components/           # Composants partagés et layout
  features/
    product/            # Expérience produit, musée et lancement 2046
    reviews/            # Services liés aux avis
    user/               # Préférences utilisateur
  lib/                  # Utilitaires, données de secours et client Supabase
  styles/               # Styles globaux et tokens de design
  data/                 # Données produit
supabase/               # Configuration et données Supabase
tests/                  # Tests automatisés
Notes
- Le panier et certaines interactions de l'interface sont des éléments
  de démonstration ; vérifiez les messages affichés avant de les
  considérer comme des opérations réelles.
- Conservez les variables d'environnement et secrets hors du dépôt
  Git.
