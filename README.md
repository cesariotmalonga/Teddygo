# TEDDYGO

Covoiturage urbain et interurbain pour l'Afrique, en commençant par Cotonou.

## Structure

- `apps/mobile` : app iPhone + Android (Expo, React Native, TypeScript, Expo Router)
- `supabase/migrations` : base de données (Postgres + PostGIS)

## Choix « coût zéro au départ »

| Brique | Outil | Coût au lancement |
|---|---|---|
| App iOS + Android | Expo (SDK libre) + EAS Build gratuit (15 builds iOS + 15 Android / mois) | 0 € |
| Carte | MapLibre + OpenFreeMap (données OpenStreetMap) | 0 €, sans clé |
| Position GPS | expo-location (puce GPS du téléphone) | 0 € |
| Base, comptes, temps réel | Supabase gratuit (500 Mo, 50 000 utilisateurs actifs / mois) | 0 € |
| Prix du trajet | distance × 1,3, sans API de routage | 0 € |

## Démarrer

```bash
cd apps/mobile
npm install
cp ../../.env.example .env   # puis remplis les valeurs (jamais commitées)
npx expo start
```

La carte MapLibre contient du code natif : elle ne tourne pas dans Expo Go.
Il faut un « development build » : `npx eas-cli@latest build --profile development --platform android`.

## Ce qui est en place

- Charte : vert #57BD5D, bleu #4295E3, mode clair et sombre (`src/theme`)
- Config multi-pays Bénin / Côte d'Ivoire, montants en XOF entiers (`src/config/countries.ts`)
- Français + anglais (`src/i18n`)
- Écran d'accueil : carte de Cotonou, position de l'utilisateur, points de rassemblement proches
- Schéma Supabase : pays, villes, points de rassemblement (avec recherche par distance), profils, règles de sécurité
