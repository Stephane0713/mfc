# Codex des traits

Interface statique pour parcourir les traits. Aucun framework ni installation de dépendance n'est nécessaire.

## Ouvrir la page

Ouvrez `index.html` par double-clic dans votre navigateur. Aucun serveur ni installation n'est nécessaire.

Les données chargées par la page sont dans `traits-data.js`, afin que l'ouverture directe fonctionne sans `fetch`. `traits.json` est conservé comme copie JSON, mais n'est pas utilisé par la page.

La recherche utilise une expression régulière (insensible à la casse) sur le nom, la classe et la description. Les menus permettent de filtrer par classe et type ; les cases à cocher filtrent par palier et sont toutes activées par défaut.
