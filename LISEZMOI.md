# Mon piano – mode d'emploi

Appli web installable (PWA) pour créer tes partitions colorées façon Synthesia.
Tout est stocké sur ton téléphone. Aucun compte, aucun serveur.

## 1. Organisation du projet

```
index.html               page unique de l'appli
manifest.webmanifest     installation sur le téléphone (nom, icônes)
sw.js                    fonctionnement hors ligne
CREDITS.txt              licences des sons (à conserver)
css/styles.css           toute l'apparence
icons/                   les 3 icônes
sons/piano/, sons/violon/   les échantillons sonores (.ogg)
js/                      le code, un fichier par fonctionnalité
```

Les fichiers de `js/` sont chargés dans cet ordre (voir `index.html`). Ils partagent tous la même portée : une variable déclarée dans `etat.js` est utilisable partout.

| Fichier | Rôle |
|---|---|
| `config.js` | nom et version de l'appli |
| `etat.js` | constantes, palette, état de la page musique, géométrie du clavier et de la grille |
| `audio.js` | chargement des sons et lecture d'une note |
| `dessin.js` | dessin du clavier et de la zone des notes |
| `notes.js` | gestes sur les notes : poser, sélectionner, déplacer, durée, supprimer |
| `clavier.js` | gestes sur le clavier : jouer, naviguer, pincer |
| `lecture.js` | lecture d'une capsule, tempo, zoom vertical |
| `capsules.js` | tiroir, ouvrir / nouvelle / enregistrer une capsule |
| `dialogues.js` | boîtes de confirmation et de saisie |
| `rendu.js` | dessin d'une capsule en aperçu et en image PNG |
| `liste-capsules.js` | liste du tiroir, réordonner, menu ⋮, lecture d'ensemble |
| `couleurs.js` | fenêtre de choix des couleurs |
| `reglages.js` | zoom horizontal, vitesse, notes par temps |
| `stockage.js` | base de données locale et sauvegarde automatique |
| `accueil.js` | liste des musiques |
| `options-generales.js` | valeurs par défaut, mode sombre, hauteur du clavier |
| `export.js` | export / import .json, images PNG, zip |
| `demarrage.js` | démarrage de l'appli (chargé en dernier) |

**Pour retrouver quelque chose** : ouvre le fichier du thème. Chaque fichier commence par un en-tête, et chaque fonction a une ligne de commentaire au-dessus d'elle qui explique ce qu'elle fait.
Si tu ajoutes un fichier `.js`, ajoute-le dans `index.html` (au bon endroit) **et** dans la liste `FILES` de `sw.js`.

## 2. Mettre l'appli en ligne (une seule fois)

Compte GitHub gratuit sur **github.com**, puis :

1. **+ → New repository**, nom `mon-piano`, **Public**, coche **Add a README file**, puis **Create repository**.
2. **Décompresse** le zip (application Fichiers sur téléphone).
3. **Envoie les fichiers**, en gardant les dossiers :
   - **Sur ordinateur (le plus simple)** : **Add file → Upload files**, puis glisse **tout le contenu** du dossier décompressé, dossiers compris. **Commit changes**.
   - **Depuis un téléphone** : GitHub ne permet pas d'envoyer un dossier entier, il faut créer les dossiers d'abord.
     1. **Add file → Create new file**, tape `js/.gitkeep` dans le nom, **Commit changes**. Répète avec `css/.gitkeep`, `icons/.gitkeep`, `sons/piano/.gitkeep`, `sons/violon/.gitkeep`.
     2. Ouvre un dossier (par exemple `js`), **Add file → Upload files → choose your files**, sélectionne tous les fichiers du dossier correspondant, **Commit changes**. Fais-le pour chacun des 5 dossiers.
     3. À la racine du dépôt, envoie `index.html`, `manifest.webmanifest`, `sw.js`, `CREDITS.txt` et `LISEZMOI.md`.
4. **Settings → Pages** : **Deploy from a branch**, branche **main**, dossier **/ (root)**, **Save**.
5. Après 1 à 2 minutes, l'adresse apparaît en haut de la page Pages :
   `https://TON-PSEUDO.github.io/mon-piano/`

## 3. Installer l'appli sur le téléphone

1. Ouvre l'adresse dans **Chrome** (ou Edge / Samsung Internet), avec internet.
2. Menu **⋮ → Installer l'application** (ou *Ajouter à l'écran d'accueil*).
3. Lance l'appli depuis l'icône. La première fois, les sons se téléchargent (quelques secondes). Ensuite elle marche **sans internet**, même en mode avion.

## 4. Sauvegarde de tes musiques

- Les musiques sont enregistrées dans le navigateur, sur ce téléphone et pour cette adresse précise.
- **Vider les données du site, désinstaller l'appli ou changer l'adresse (renommer le dépôt) efface tout.**
- Fais donc régulièrement : accueil → ⚙ → **Exporter toutes les musiques**, et garde le fichier `.json` ailleurs (Drive, ordinateur).
- Pour restaurer ou changer de téléphone : ⚙ → **Importer des musiques**. Rien n'est jamais écrasé : une musique déjà présente est ajoutée en copie.
- Les musiques créées dans la page de test de Claude ne se transfèrent pas toutes seules : exporte-les là-bas, importe-les ici.

## 5. Images des capsules

Menu ⋮ d'une musique, ou bouton du tiroir : **Imprimer les capsules (PNG)**. L'appli demande le fond :
- **Blanc** pour imprimer,
- **Noir** pour les garder affichées sur le téléphone.

Les capsules ignorées ne sont pas exportées. Les images (1600 px de large, avec ton zoom) sont nommées `titre-capsule.png` et regroupées dans un fichier `.zip` : décompresse-le dans l'application Fichiers.

## 6. Changer le nom ou l'icône

**Nom** : `js/config.js` (`APP_NAME`) et, dans `manifest.webmanifest`, les champs `name` et `short_name`.
**Icône** : remplace les trois images de `icons/` par les tiennes, **mêmes noms et mêmes tailles** :
`icon-192.png` (192 × 192), `icon-512.png` (512 × 512), `icon-maskable-512.png` (512 × 512, dessin au centre : Android peut le découper en rond).
Pour remplacer un fichier sur GitHub : ouvre son dossier, **Add file → Upload files** avec un fichier de même nom, **Commit changes**.
Puis **désinstalle et réinstalle** l'appli sur le téléphone.

## 7. Mettre à jour l'appli

Renvoie les fichiers modifiés (ils remplacent les anciens). Au prochain lancement avec internet, l'appli récupère la nouvelle version, parfois après deux fermetures / réouvertures.
Si des fichiers sont ajoutés ou retirés, mets à jour `FILES` dans `sw.js` et change `mon-piano-v1` en `mon-piano-v2`.

## 8. Un souci ?

- **Page 404** : attends quelques minutes, vérifie que le dépôt est *Public* et qu'`index.html` est bien à la racine.
- **Page blanche ou pas de son** : vérifie que les dossiers `js/`, `css/`, `icons/` et `sons/` ont bien été envoyés avec leurs fichiers, et recharge avec internet.
- **Pas de bouton « Installer »** : utilise Chrome, ouvre l'adresse en `https://`, et recharge une fois.
