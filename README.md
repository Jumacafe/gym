# IronLog

Para actualizar GitHub Pages, copiá el contenido de gym-main a la raíz del repositorio, incluida la carpeta .github. Antes de actualizar, exportá una copia desde Ajustes. Usá el mismo dominio y navegador para conservar los datos locales. Las fotos se guardan por separado.

Abrí el sitio con conexión la primera vez. En Safari, usá Compartir → Añadir a pantalla de inicio. La navegación sin conexión requiere HTTPS o localhost.

En Inicio y Nutrición podés activar el balance semanal. Se ignoran días en blanco y se pueden excluir días incompletos. La compensación está limitada al menor valor entre 200 kcal y el 10 % de la meta diaria. Las submetas se editan desde Inicio o Mi físico.

Para probar localmente ejecutá python3 -m http.server 8000 y abrí http://localhost:8000/. Después de modificar archivos ejecutá python3 build_cache.py para regenerar la caché. Las pruebas con datos simulados se ejecutan con node tests/run.cjs y node tests/offline.cjs.
