# Traducciones de posts

- Escribe el artículo español como `nombre.md` en esta carpeta. Su URL será `/posts/nombre`.
- Guarda la variante inglesa como `en/nombre.md`. Su URL será `/en/posts/nombre`.
- Usa el mismo nombre de archivo para que el selector de idioma encuentre la pareja. Si no existe la traducción, el post solo aparecerá en los listados españoles.
- Copia el frontmatter de cada variante y traduce `title`, `description` y el contenido. Las fechas y los datos técnicos pueden conservarse.
- En Markdown, una imagen en `en/nombre.md` que esté bajo `src/assets` necesita subir un nivel más: `../../../assets/images/...`, frente a `../../assets/images/...` desde la raíz de `posts`.
