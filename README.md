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
npx expo start          # puis scanne le QR code avec Expo Go (Android) ou l'appareil photo (iPhone)
```

Pas besoin de `.env` pour l'instant : l'app tourne entièrement avec des **données fictives**
(`src/data/mock.ts`). Quand Supabase sera branché : `cp ../../.env.example .env` et remplir les valeurs (jamais commitées).

### Expo Go ou version installée ?

- **Expo Go** (le plus simple) : tous les écrans marchent. La carte est un **aperçu dessiné** de Cotonou,
  car MapLibre contient du code natif absent d'Expo Go.
- **Version installée** (« development build ») : la vraie carte MapLibre + OpenFreeMap s'affiche.
  `npx eas-cli@latest build --profile development --platform android` (gratuit dans le quota EAS).
- **Navigateur** : `npx expo start --web`, pratique pour regarder les écrans sur ordinateur.

## Ce qui est en place

- Charte des maquettes : vert #57BD5D, bleu #4295E3, police Manrope, mode clair et sombre
  (Système / Clair / Sombre dans Menu → Apparence) (`src/theme`, `src/components/ui`)
- Navigation à 5 onglets (Accueil, Trajets, Proposer, Portefeuille, Menu) et écrans empilés (`src/app`)
- Parcours passager : accueil → recherche → résultats groupés par point de rassemblement → détail du trajet
  → paiement liquide ou Mobile Money (simulé) → code de prise en charge
- Carte des points de rassemblement de Cotonou avec filtres et fiche du point (`src/features/map`)
- Parcours conducteur : proposer un trajet (prix conseillé 50 FCFA/km), portefeuille, profil conducteur
- Frais TEDDYGO de 100 FCFA par place (modèle B du plan), désactivables par un seul interrupteur (`src/config/pricing.ts`)
- Crédit commissions des chauffeurs : en liquide, le passager remet tout au chauffeur et les frais sont pris sur
  son crédit prépayé (réservés à la réservation, prélevés à la montée, rendus si annulation). Sans crédit suffisant,
  le liquide est indisponible et le trajet reste réservable en Mobile Money. Recharge en Mobile Money ou depuis les gains.
  Règles côté base : `supabase/migrations/0002_driver_credit.sql`
- Config multi-pays Bénin / Côte d'Ivoire, montants en XOF entiers (`src/config/countries.ts`)
- Schéma Supabase : pays, villes, points de rassemblement (avec recherche par distance), profils, règles de sécurité

Les réservations et trajets publiés restent en mémoire et disparaissent à la fermeture de l'app :
c'est normal tant que la base n'est pas branchée.
