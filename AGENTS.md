# Instrucciones para agentes

Blog bilingüe de rojofw en Astro. El español es el idioma original y el inglés es obligatorio. Un `push` a `dev` publica el sitio; `main` se genera sola y no se edita.

## Regla obligatoria: español e inglés

**Ninguna entrada se publica sin su versión inglesa.**

- Español en `src/content/posts/<slug>.md`; inglés en `src/content/posts/en/<slug>.md`, con el mismo nombre de archivo.
- Traduce título, descripción, etiquetas, cuerpo, textos alternativos y textos de los diagramas. Las versiones inglesas de los diagramas terminan en `-en.svg`.
- Conserva fechas, enlaces, cifras, hashes, límites y grado de certeza. Traduce con naturalidad, no palabra por palabra.
- Si cambias una versión ya publicada, actualiza la otra en el mismo commit.
- `pnpm build` ejecuta `check:translations` y falla si falta la pareja. No lo desactives ni lo esquives, y no marques una entrada como borrador para saltártelo.

Rutas y detalles: `src/content/posts/_TRANSLATIONS.md`.

## Palabra clave: `publicar`

Cuando el autor pida publicar una entrada ("publicar", "publica", "publícalo"), eso autoriza el commit y el `push` a `dev` **de esa entrada**. Hazlo en este orden:

1. Identifica la entrada. Si hay más de una posible, pregunta.
2. Comprueba que estás en `dev` y al día con `origin/dev`.
3. Revisa que el texto en español esté terminado: sin marcas pendientes, secretos ni datos personales en texto o capturas.
4. Crea o actualiza la versión inglesa y sus diagramas.
5. Pon `draft: false` y la misma `pubDatetime` en ambas versiones. Una fecha futura no se publica.
6. Ejecuta `pnpm check:translations`. Si falla, corrige y repite. No hace falta compilar en local: lo hace GitHub.
7. Añade al commit solo los archivos de la entrada, por su nombre. Nunca `git add .` ni `git add -A`: puede haber borradores del autor sin terminar.
8. Haz `push` a `dev`, sin `--force`. Con eso basta: GitHub compila y publica solo. Si la compilación falla, el sitio anterior sigue en línea.
9. Espera a que termine el flujo `Publicar blog` y abre las dos URL: `/posts/<slug>/` y `/en/posts/<slug>/`.
10. Entrega ambos enlaces. Si algo falló, dilo; no lo des por publicado.

Mencionar la palabra en una pregunta ("¿qué falta para publicar?") no es una orden de publicar.

## Redacción

Si existe `.skills/investigador-cercano/SKILL.md`, léelo antes de escribir o revisar una entrada.
