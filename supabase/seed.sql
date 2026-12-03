-- ============================================================================
-- SEED DATA: SPORTING PROFILES
-- ============================================================================
INSERT INTO public.sporting_profiles (name, description, preferences) VALUES
('Beginner Trail Runner', 'New to trail running, needs comfort and guidance.', '{"focus": ["cushioning", "stability"], "distance": "short"}'),
('Gravel Commuter', 'Uses gravel bike for daily commuting and weekend adventures.', '{"focus": ["durability", "versatility", "weather_protection"]}'),
('Family Camper', 'Weekend camping with family, values ease of setup and space.', '{"focus": ["ease_of_use", "space", "value"]}'),
('Performance Runner', 'Experienced runner seeking lightweight, responsive gear.', '{"focus": ["weight", "energy_return", "breathability"]}')
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- SEED DATA: PRODUCTS (4 Requested Items)
-- ============================================================================
INSERT INTO public.products (slug, name, category, description, price, currency, image_url, specifications, technical_data, durability_information, repairability_information, second_life_information) VALUES
('chaussettes-running-kiprun', 'Chaussettes de Running Kiprun Light', 'Running', 'Chaussettes légères et respirantes pour la course sur route.', 12.99, 'EUR', 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?auto=format&fit=crop&w=500&q=80', 
 '{"material": "80% Polyamide, 20% Élasthanne", "weight": "40g"}', 
 '{"seamless_toe": true, "moisture_wicking": true}', 
 'Tested for 500km of running without significant wear.', 
 'Limited repairability due to knitted structure.', 
 'Can be recycled through Decathlon textile recycling programs.'),

('velo-gravel-van-rysel-edr', 'Vélo Gravel Van Rysel EDR AF', 'Cycling', 'Cadre aluminium robuste, géométrie stable pour la route et les chemins.', 1499.00, 'EUR', 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=500&q=80',
 '{"frame": "Aluminium 6061", "groupset": "Microshift Advent X 10s", "tires": "700x40c"}',
 '{"weight_kg": 10.5, "max_rider_weight_kg": 120}',
 'Cadre garanti à vie. Composants conçus pour 10 000 km.',
 'Haute réparabilité : tous les composants sont standards et disponibles en magasin.',
 'Cadre repris dans le programme Seconde Vie Decathlon.'),

('chaussures-trail-mt2', 'Chaussures de Trail MT2', 'Trail Running', 'Adhérence optimale sur terrain boueux et technique.', 89.99, 'EUR', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=80',
 '{"drop": "8mm", "weight": "280g (taille 42)", "outsole": "Caoutchouc naturel"}',
 '{"lugs_depth_mm": 5, "waterproof": false}',
 'Semelle extérieure testée pour 1000km en terrain accidenté.',
 'Score de réparabilité : 7/10. Possibilité de changer les lacets et semelles de propreté.',
 'Don possibles aux associations sportives partenaires après usage intensif.'),

('tente-camping-arpenaz-2', 'Tente de Camping 2 Places Arpenaz', 'Camping', 'Tente facile à monter, idéale pour le camping occasionnel.', 59.99, 'EUR', 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=500&q=80',
 {"capacity": 2, "seasons": 2, "setup_time_min": 10},
 '{"fabric_denier": "75D", "waterproof_rating_mm": 2000}',
 'Mâts en fibre de verre résistants aux vents modérés.',
 'Mâts et haubans remplaçables individuellement en magasin.',
 'Toile recyclable via les points de collecte Decathlon.'
)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- SEED DATA: SUSTAINABILITY INFORMATION
-- ============================================================================
INSERT INTO public.sustainability_information (product_id, repairability_score, spare_parts_information, maintenance_advice, second_life_information)
SELECT id, 4, 'Aucune pièce détachée spécifique', 'Laver à 30°C, ne pas utiliser d''assouplissant.', 'Recyclage textile en magasin'
FROM public.products WHERE slug = 'chaussettes-running-kiprun'
ON CONFLICT (product_id) DO NOTHING;

INSERT INTO public.sustainability_information (product_id, repairability_score, spare_parts_information, maintenance_advice, second_life_information)
SELECT id, 8, 'Pneus, patins de frein, câbles disponibles', 'Nettoyer la chaîne et lubrifier après chaque sortie humide.', 'Reprise en magasin pour reconditionnement'
FROM public.products WHERE slug = 'velo-gravel-van-rysel-edr'
ON CONFLICT (product_id) DO NOTHING;

INSERT INTO public.sustainability_information (product_id, repairability_score, spare_parts_information, maintenance_advice, second_life_information)
SELECT id, 7, 'Lacets, semelles de propreté', 'Brosser la terre après chaque sortie, sécher à l''air libre.', 'Don aux associations via le programme Sport pour Tous'
FROM public.products WHERE slug = 'chaussures-trail-mt2'
ON CONFLICT (product_id) DO NOTHING;

INSERT INTO public.sustainability_information (product_id, repairability_score, spare_parts_information, maintenance_advice, second_life_information)
SELECT id, 8, 'Mâts, haubans, piquets, toile intérieure', 'Ne pas ranger la tente humide pour éviter les moisissures.', 'Recyclage des matériaux synthétiques'
FROM public.products WHERE slug = 'tente-camping-arpenaz-2'
ON CONFLICT (product_id) DO NOTHING;

-- ============================================================================
-- SEED DATA: PRODUCT VARIANTS
-- ============================================================================
INSERT INTO public.product_variants (product_id, size, variant_data, stock_status)
SELECT id, '36-39', '{"color": "Bleu"}', 'in_stock' FROM public.products WHERE slug = 'chaussettes-running-kiprun' ON CONFLICT DO NOTHING;
INSERT INTO public.product_variants (product_id, size, variant_data, stock_status)
SELECT id, '40-43', '{"color": "Bleu"}', 'in_stock' FROM public.products WHERE slug = 'chaussettes-running-kiprun' ON CONFLICT DO NOTHING;
INSERT INTO public.product_variants (product_id, size, variant_data, stock_status)
SELECT id, 'M', '{"color": "Orange"}', 'in_stock' FROM public.products WHERE slug = 'velo-gravel-van-rysel-edr' ON CONFLICT DO NOTHING;
INSERT INTO public.product_variants (product_id, size, variant_data, stock_status)
SELECT id, '42', '{"color": "Rouge/Noir"}', 'low_stock' FROM public.products WHERE slug = 'chaussures-trail-mt2' ON CONFLICT DO NOTHING;
INSERT INTO public.product_variants (product_id, size, variant_data, stock_status)
SELECT id, '2 Places', '{"color": "Vert"}', 'in_stock' FROM public.products WHERE slug = 'tente-camping-arpenaz-2' ON CONFLICT DO NOTHING;

-- ============================================================================
-- SEED DATA: ACCESSORIES
-- ============================================================================
INSERT INTO public.accessories (id, name, category, description, price, image_url) VALUES
(gen_random_uuid(), 'Chaussettes Running Lot de 2', 'Running', 'Pack économique de chaussettes complémentaires.', 19.99, 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?auto=format&fit=crop&w=500&q=80'),
(gen_random_uuid(), 'Chambre à air Gravel 700x40', 'Cycling', 'Chambre à air robuste avec valve Presta.', 6.99, 'https://images.unsplash.com/photo-1558526800-42c05f44a14c?auto=format&fit=crop&w=500&q=80'),
(gen_random_uuid(), 'Guêtres de Trail', 'Trail Running', 'Protection contre la boue et les cailloux.', 24.99, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=80'),
(gen_random_uuid(), 'Tapis de sol de tente', 'Camping', 'Protection supplémentaire pour le sol de la tente.', 14.99, 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=500&q=80')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- SEED DATA: PRODUCT ACCESSORIES (Junction)
-- ============================================================================
INSERT INTO public.product_accessories (product_id, accessory_id, compatibility_score, compatibility_reason)
SELECT p.id, a.id, 95, 'Indispensable pour les longues sorties afin d''avoir une paire de rechange.'
FROM public.products p, public.accessories a WHERE p.slug = 'chaussures-trail-mt2' AND a.name = 'Chaussettes Running Lot de 2'
ON CONFLICT DO NOTHING;

INSERT INTO public.product_accessories (product_id, accessory_id, compatibility_score, compatibility_reason)
SELECT p.id, a.id, 100, 'Pièce d''usure standard à toujours avoir sur soi en randonnée gravel.'
FROM public.products p, public.accessories a WHERE p.slug = 'velo-gravel-van-rysel-edr' AND a.name = 'Chambre à air Gravel 700x40'
ON CONFLICT DO NOTHING;

INSERT INTO public.product_accessories (product_id, accessory_id, compatibility_score, compatibility_reason)
SELECT p.id, a.id, 90, 'Protège la toile de la tente et améliore l''isolation du sol.'
FROM public.products p, public.accessories a WHERE p.slug = 'tente-camping-arpenaz-2' AND a.name = 'Tapis de sol de tente'
ON CONFLICT DO NOTHING;

-- ============================================================================
-- SEED DATA: REVIEWS
-- ============================================================================
INSERT INTO public.reviews (product_id, author, rating, title, content, sporting_level, usage_context, durability_feedback, technical_feedback)
SELECT id, 'Marie L.', 5, 'Parfaites pour débuter', 'Très confortables, pas d''ampoules après 10km.', 'Beginner', 'Road running', 'Aucune usure visible après 2 mois.', 'Respirantes comme annoncé.'
FROM public.products WHERE slug = 'chaussettes-running-kiprun'
ON CONFLICT DO NOTHING;

INSERT INTO public.reviews (product_id, author, rating, title, content, sporting_level, usage_context, durability_feedback, technical_feedback)
SELECT id, 'Thomas D.', 4, 'Excellent rapport qualité/prix', 'Vélo stable et polyvalent. Un peu lourd mais très robuste.', 'Gravel Commuter', 'Daily commute & weekend', 'Cadre impeccable après 3000km.', 'Passage de câbles interne bien pensé.'
FROM public.products WHERE slug = 'velo-gravel-van-rysel-edr'
ON CONFLICT DO NOTHING;

INSERT INTO public.reviews (product_id, author, rating, title, content, sporting_level, usage_context, durability_feedback, technical_feedback)
SELECT id, 'Sophie M.', 5, 'Grip incroyable', 'Ne glisse pas, même dans la boue. Très bon maintien.', 'Performance Runner', 'Technical trail', 'Semelle très résistante aux cailloux.', 'Drop de 8mm confortable pour les mollets.'
FROM public.products WHERE slug = 'chaussures-trail-mt2'
ON CONFLICT DO NOTHING;

INSERT INTO public.reviews (product_id, author, rating, title, content, sporting_level, usage_context, durability_feedback, technical_feedback)
SELECT id, 'Famille Martin', 4, 'Facile à monter', 'Montée en 15 minutes par deux personnes. Spacieuse.', 'Family Camper', 'Weekend camping', 'Zip un peu fragile, mais toile solide.', 'Bonne tenue au vent.'
FROM public.products WHERE slug = 'tente-camping-arpenaz-2'
ON CONFLICT DO NOTHING;

-- ============================================================================
-- SEED DATA: PRODUCT DESCRIPTIONS (Smart/AI)
-- ============================================================================
INSERT INTO public.product_descriptions (product_id, profile, conditions, description, key_points)
SELECT id, 'Beginner Trail Runner', '{"weather": "dry", "distance": "<10km"}', 
 'Ces chaussettes Kiprun Light sont conçues pour offrir un confort maximal aux coureurs débutants. Leur tissu respirant évacue l''humidité, tandis que leur construction sans coutures prévient les frottements et les ampoules lors de vos premières sorties trail.', 
 '["Sans coutures pour éviter les ampoules", "Tissu respirant et évacuant la transpiration", "Maintien optimal de la voûte plantaire"]'
FROM public.products WHERE slug = 'chaussettes-running-kiprun'
ON CONFLICT DO NOTHING;

INSERT INTO public.product_descriptions (product_id, profile, conditions, description, key_points)
SELECT id, 'Gravel Commuter', '{"weather": "all", "distance": "daily"}', 
 'Le Van Rysel EDR AF est le compagnon idéal pour le cycliste urbain qui souhaite s''aventurer sur les chemins le week-end. Son cadre en aluminium 6061 offre un excellent compromis entre rigidité et absorption des vibrations, tandis que sa géométrie stable inspire confiance sur tous les terrains.', 
 '["Cadre aluminium 6061 robuste et léger", "Géométrie stable pour la route et les chemins", "Compatible avec des pneus larges jusqu''à 40c"]'
FROM public.products WHERE slug = 'velo-gravel-van-rysel-edr'
ON CONFLICT DO NOTHING;