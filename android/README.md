# ГдеМоиДеньги — Исходники Android APK

Нативный проект Android-приложения «ГдеМоиДеньги» (Учёт смен и зарплаты).

## Структура проекта
- `src/main/AndroidManifest.xml` — манифест приложения (minSdk: 26, targetSdk: 35)
- `src/main/java/com/agy/gdemoidengi/MainActivity.java` — главная активность с поддержкой аппаратного ускорения, WebView, темного режима и диалогов
- `src/main/assets/` — скомпилированное веб-приложение «ГдеМоиДеньги» (работает 100% офлайн без интернета)
- `src/main/res/` — ресурсы, иконка (`ic_launcher.png`), стили, строки
- `release.keystore` — ключ подписи APK (пароль: `password`, алиас: `gdemoidengi`)
- `build.sh` — скрипт автоматической сборки и подписи APK через aapt, javac, d8 и apksigner

## Сборка APK на устройстве:
```bash
bash build.sh
```
После сборки готовый файл `GdeMoiDengi.apk` создаётся в папке `bin/` и автоматически копируется в папку **«Загрузки»** (`/storage/emulated/0/Download/GdeMoiDengi.apk`).
