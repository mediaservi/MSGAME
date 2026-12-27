# GUÍA RÁPIDA JOSEP — IA local en tu Mac (pega cada bloque en Terminal; NO verificado por Claude)
1. Instala Homebrew si no lo tienes: https://brew.sh (te da una línea para pegar).
2. Herramientas: `brew install ollama node && brew install --cask blender visual-studio-code`
3. Arranca Ollama como servicio: `brew services start ollama`
4. Descarga el modelo (~9 GB): `ollama pull qwen2.5-coder:14b`
5. Prueba que responde: `ollama run qwen2.5-coder:14b "Escribe hola en una línea"`  (salir: /bye)
6. Más memoria de contexto (recomendado): `launchctl setenv OLLAMA_CONTEXT_LENGTH 16384 && brew services restart ollama`
7. Cline en VS Code: `code --install-extension saoudrizwan.claude-dev`
8. En Cline → engranaje → API Provider: Ollama · Base URL: http://localhost:11434 · Model: qwen2.5-coder:14b
9. Muse (POR CONFIRMAR, depende de tu versión): Ajustes → Modelo/Proveedor → "OpenAI compatible" → URL http://localhost:11434/v1 · clave: ollama · modelo: qwen2.5-coder:14b
10. Clona el repo si no lo tienes: `git clone https://github.com/mediaservi/msgame ~/msgame` (usa tu sesión de GitHub)
11. Lanza la canalización: `bash ~/msgame/fuentes/local-mac/ejecutar_local.sh ~/msgame/fuentes/local-mac/escena_base.json ~/salida_prueba`
12. Si falla algo, te dirá la línea con ERROR; pégasela a Claude o a Muse. Nada se publica solo.
13. Para texturas KTX2 (opcional): `brew install ktx-software` (comprobar nombre del paquete).
14. Ollama gasta RAM: ciérralo con `brew services stop ollama` cuando no lo uses.
15. Tareas para la IA local: guiones bpy/escena.json, traducciones ES/EN/CA, revisión de capturas. Claude solo publica a main.
