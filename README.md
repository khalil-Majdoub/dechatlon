"# dechatlon

## Vision produit 2046

La projection générée utilise l’Edge Function Supabase `product-vision`. Déployez-la et configurez le secret côté serveur ; aucune clé de fournisseur LLM ne doit être placée dans les variables `VITE_*` :

```sh
supabase functions deploy product-vision
supabase secrets set LLM_API_KEY=<your-provider-key>
```

La fonction utilise par défaut l’API OpenAI compatible Chat Completions et le modèle `gpt-4o-mini`. `LLM_API_URL` et `LLM_MODEL` peuvent être configurés comme secrets Supabase pour remplacer ces valeurs. Sans fonction disponible ou sans configuration Supabase côté application, l’interface affiche une projection illustrative statique."
