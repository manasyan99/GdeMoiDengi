# 💰 ГдеМоиДеньги (WhereIsMyMoney)

[![Live Demo](https://img.shields.io/badge/🌐_Открыть_онлайн-GitHub_Pages-10b981?style=for-the-badge)](https://manasyan99.github.io/GdeMoiDengi/)
[![Android APK](https://img.shields.io/badge/🤖_Скачать-Android_APK-34d399?style=for-the-badge)](https://github.com/manasyan99/GdeMoiDengi/releases/download/v1.0.0/GdeMoiDengi.apk)
[![iOS App](https://img.shields.io/badge/🍏_Установить-iPhone_/_iPad-0ea5e9?style=for-the-badge)](https://github.com/manasyan99/GdeMoiDengi/releases/tag/v1.0.0)

Мобильное приложение для всех, кто работает сменами. Отмечаешь смену одним касанием — оно само считает, сколько ты заработал за месяц **на руки**.

**Без рекламы и регистрации** — все данные хранятся только у вас на устройстве. Поддержка **30 языков**.

---

## 📱 Скриншоты

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/dashboard.jpg" alt="Главный экран — Зарплата месяца" width="260" />
      <br />
      <b>💰 Зарплата месяца</b>
      <br />
      <sub>Факт на руки, прогноз, аванс 1–15, остаток 16–31 и цель</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/calendar.jpg" alt="Интерактивный календарь смен" width="260" />
      <br />
      <b>📅 Календарь в 1 касание</b>
      <br />
      <sub>Быстрая разметка по дням, выбор месяца/года, графики 2/2, 3/3, 5/2</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/stats.jpg" alt="Годовая статистика и экспорт в Excel" width="260" />
      <br />
      <b>📊 Статистика и Excel</b>
      <br />
      <sub>Доход по 12 месяцам, чаевые, выгрузка .xlsx и отчёт начальнику</sub>
    </td>
  </tr>
</table>

---

## ✨ Возможности

- **Гибкая оплата:** посменная, почасовая или фиксированный оклад.
- **Модуль «Зарплата месяца»:** факт на руки, прогноз к концу месяца, разбивка на **Аванс (1–15)** и **Окончательный расчёт (16–31)**, прогресс к финансовой цели.
- **Интерактивный календарь:**
  - Выбор любого **месяца и года** в 1 клик.
  - Нажатие на **каждый день отдельно** (полное редактирование или **режим быстрой разметки в 1 касание**: День, Ночь, Сутки 24ч, Подработка, Выходной, Отпуск, Больничный).
- **Быстрая настройка:** ставка, часы, валюта, налог (0%, 4%, 6%, 13% НДФЛ или свой %), ночные доплаты (+20%..+50%), переработки (×1.5 / ×2) и праздники ×2.
- **Генератор графиков:** 2/2, 3/3, 5/2 (Пн–Пт), 1/3, 1/2, 4/2 или свой цикл — заполнение на **1, 3 или 12 месяцев** за секунду.
- **Несколько сотрудников:** добавление, редактирование, персональные ставки и командный календарь.
- **Отчёты и экспорт:** выгрузка табеля в **Excel (`.xlsx`)** и готовый отчёт для начальника в Telegram / WhatsApp.
- **30 языков, 100% офлайн:** локальное хранение + резервное копирование и восстановление JSON.

---

## 📲 Установка и запуск

- **🌐 Веб-версия (PWA):** [manasyan99.github.io/GdeMoiDengi](https://manasyan99.github.io/GdeMoiDengi/)
- **🤖 Android APK:** [Скачать `GdeMoiDengi.apk`](https://github.com/manasyan99/GdeMoiDengi/releases/download/v1.0.0/GdeMoiDengi.apk)
- **🍏 iOS (iPhone / iPad):**
  - В 1 клик через Safari: [Скачать профиль `GdeMoiDengi.mobileconfig`](https://github.com/manasyan99/GdeMoiDengi/releases/download/v1.0.0/GdeMoiDengi.mobileconfig)
  - Через AltStore / Sideloadly / TrollStore: [Скачать `GdeMoiDengi.ipa`](https://github.com/manasyan99/GdeMoiDengi/releases/download/v1.0.0/GdeMoiDengi.ipa)

---

## 🛠️ Локальная разработка

```bash
npm install
npm run dev
```

Сборка продакшн-версии:

```bash
npm run build
```

## 📂 Структура проекта

- `src/` — исходный код веб-приложения (React 18 + TypeScript + Vite + Tailwind CSS)
- `android/` — нативный Android WebView-проект и скрипт сборки APK
- `ios/` — нативный iOS Xcode-проект (SwiftUI + WKWebView)
- `docs/screenshots/` — скриншоты интерфейса приложения
