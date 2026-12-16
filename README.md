# La Cave de l'Œnologue — site web

Site statique (HTML/CSS/JS, sans dépendance) : ouvrir `index.html` dans un navigateur ou le déposer chez n'importe quel hébergeur.

- `index.html` — page unique : accueil, œnologue, sélection, lieu, vignerons, évènements, concours, agenda & newsletter, infos pratiques
- `assets/css/style.css` — styles (palette d'origine : #052117, #334029, #615E3C, #8F7D4E, #BD9B60, #C36D15)
- `assets/js/main.js` — menu, animations, statut « ouvert / fermé », agenda, formulaire de newsletter
- `assets/img/` — logo et photos

## Mettre à jour l'agenda

Ouvrir `assets/js/agenda.js` et ajouter un bloc par évènement ou actualité (le mode d'emploi est en haut du fichier).
Les dates passées disparaissent toutes seules ; sans évènement à venir, un message invite à s'inscrire à la newsletter.

## Brancher la newsletter

Ouvrir `assets/js/config.js` et coller l'adresse du formulaire de votre outil d'e-mailing (Brevo recommandé) dans `endpoint`.
Champs envoyés : `EMAIL`, `PRENOM`, `INTERETS`, `OPT_IN`.
Tant que rien n'est configuré, l'inscription ouvre un e-mail pré-rempli adressé à contact@lacavedeloenologue.fr.

## Après chaque modification

Les fichiers CSS, JS et images sont appelés avec un numéro de version (`?v=5`) dans `index.html`.
Après une modification, augmenter ce numéro partout (`?v=6`, etc.) : les navigateurs rechargeront alors les nouveaux fichiers au lieu d'afficher l'ancienne version gardée en cache.
