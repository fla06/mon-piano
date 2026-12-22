# Mon piano – mode d'emploi

Appli web installable (PWA) pour créer tes partitions colorées façon Synthesia.
Tout est stocké sur ton téléphone. Aucun compte, aucun serveur.

## 1. Mettre l'appli en ligne (une seule fois)

Tu n'as besoin que d'un compte GitHub gratuit, et ça marche depuis un téléphone.

1. Crée un compte sur **github.com**.
2. Crée un dépôt : **+** en haut → **New repository**. Nom : `mon-piano`. Laisse-le **Public**. Coche **Add a README file** (sans ça, le bouton d'envoi n'apparaît pas), puis **Create repository**.
3. **Décompresse** le zip sur ton téléphone (application Fichiers).
4. Dans ton dépôt : **Add file → Upload files → choose your files**. Sélectionne **tous** les fichiers décompressés (une cinquantaine, il n'y a volontairement aucun dossier). Attends la fin de l'envoi, puis **Commit changes**.
   - GitHub accepte 100 fichiers à la fois : tout tient en un seul envoi.
5. **Settings → Pages**. Sous *Build and deployment*, choisis **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.
6. Attends 1 à 2 minutes. L'adresse apparaît en haut de la page Pages :
   `https://TON-PSEUDO.github.io/mon-piano/`

## 2. Installer l'appli sur le téléphone

1. Ouvre l'adresse dans **Chrome** (ou Edge / Samsung Internet), avec une connexion internet.
2. Menu **⋮ → Installer l'application** (ou *Ajouter à l'écran d'accueil*).
3. Lance l'appli depuis l'icône. Attends quelques secondes la première fois : les sons se téléchargent. Ensuite elle marche **sans internet**, même en mode avion.

## 3. Sauvegarde de tes musiques

- Les musiques sont enregistrées dans le navigateur, sur ce téléphone et pour cette adresse précise.
- **Vider les données de Chrome pour ce site, désinstaller l'appli ou changer l'adresse (renommer le dépôt) efface tout.**
- Fais donc régulièrement : accueil → ⚙ → **Exporter toutes les musiques**. Garde le fichier `.json` ailleurs (Drive, ordinateur).
- Pour restaurer ou changer de téléphone : ⚙ → **Importer des musiques**.
- Les musiques créées dans la page de test de Claude ne se transfèrent pas toutes seules : exporte-les là-bas, importe-les ici.

## 4. Changer le nom ou l'icône

**Nom** (deux endroits) :
- `config.js` : ligne `const APP_NAME='Mon piano';` (titre et bandeau de l'accueil).
- `manifest.webmanifest` : les champs `name` et `short_name` (nom sous l'icône sur le téléphone).

**Icône** : remplace ces trois images par les tiennes, **en gardant les mêmes noms et tailles** :
- `icon-192.png` (192 × 192)
- `icon-512.png` (512 × 512)
- `icon-maskable-512.png` (512 × 512, avec le dessin au centre : Android peut le découper en rond ou en carré arrondi)

Pour remplacer un fichier : dans GitHub, **Add file → Upload files** avec un fichier de même nom, puis **Commit changes**.
Ensuite, **désinstalle puis réinstalle** l'appli pour voir le nouveau nom et la nouvelle icône.

## 5. Mettre à jour l'appli

Quand tu reçois une nouvelle version : renvoie les fichiers (même procédure, ils remplacent les anciens). Au prochain lancement avec internet, l'appli récupère la nouvelle version, parfois après l'avoir fermée et rouverte deux fois.
Si des fichiers sont ajoutés ou retirés, augmente le numéro `mon-piano-v1` en `mon-piano-v2` dans `sw.js`.

## 6. Contenu des fichiers

| Fichier | Rôle |
|---|---|
| `index.html`, `styles.css`, `app.js` | l'appli |
| `config.js` | nom et version |
| `manifest.webmanifest` | installation sur le téléphone |
| `sw.js` | fonctionnement hors ligne |
| `piano_*.ogg`, `violon_*.ogg` | les sons |
| `icon-*.png` | les icônes |
| `CREDITS.txt` | licences des sons (à conserver) |

## 7. Un souci ?

- **Page 404 après l'étape 5** : attends quelques minutes, vérifie que le dépôt est *Public* et que le fichier `index.html` est bien à la racine.
- **Pas de son** : vérifie le volume média, puis recharge la page une fois avec internet.
- **Pas de bouton « Installer »** : utilise Chrome, ouvre l'adresse en `https://`, et recharge une fois.
