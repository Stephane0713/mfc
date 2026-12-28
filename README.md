# Codex des traits

Interface statique pour parcourir les données de `traits.json`. Aucun framework ni installation de dépendance n'est nécessaire.

## Lancer en local

Le navigateur bloque la lecture de fichiers JSON via `file://`. Depuis ce dossier, lancez un petit serveur local avec Python :

```powershell
py -m http.server 8000
```

Puis ouvrez <http://localhost:8000>. Arrêtez le serveur avec `Ctrl+C`.

La recherche porte sur le nom, la classe et la description. Les menus permettent de filtrer par classe et par type.
