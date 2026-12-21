# 💰 ГдеМоиДеньги (WhereIsMyMoney)

[![Live Demo](https://img.shields.io/badge/🌐_Открыть_онлайн-GitHub_Pages-0D96F2?style=for-the-badge)](https://manasyan99.github.io/GdeMoiDengi/)
[![Android APK](https://img.shields.io/badge/🤖_Скачать-Android_APK_v1.1.0-FACC15?style=for-the-badge&logoColor=1E2436)](https://github.com/manasyan99/GdeMoiDengi/releases/download/v1.1.0/GdeMoiDengi.apk)
[![iOS App](https://img.shields.io/badge/🍏_Установить-iPhone_/_iPad-4B42E0?style=for-the-badge)](https://github.com/manasyan99/GdeMoiDengi/releases/tag/v1.1.0)

Мобильное приложение для всех, кто работает сменами. Отмечаешь смену одним касанием — оно само считает, сколько ты заработал за месяц **на руки**.

**Без рекламы и регистрации** — все данные хранятся только у вас на устройстве. Поддержка **30 языков**.

---

## 📱 Скриншот (v1.1.0)

<p align="center">
  <img src="docs/screenshots/dashboard.jpg" alt="ГдеМоиДеньги v1.1.0 — главный экран, будильник и календарь" width="300" />
  <br />
  <b>💰 Зарплата месяца · ⏰ Будильник смен · 📅 Календарь в 1 касание</b>
</p>

---

## ✨ Возможности

- **Новый яркий дизайн (v1.1.0):** сине-индиговый градиент, белые карточки с тенями, золотые акценты и сверхкомпактная однострочная шапка.
- **Умный будильник и напоминания:**
  - Автоподстройка под график (отдельно для дневных/суточных и ночных смен — **не звенит в выходные и отпуск**).
  - Ежедневное напоминание **«Отметить смену»**, произвольные будильники, мелодии, вибрация и отсрочка (*Snooze*).
  - **Android APK:** фоновые будильники через системный `AlarmManager`.
  - **iPhone / Safari:** экспорт всех сигналов на 30 дней в системный календарь (`.ics`).
- **Интерактивный календарь:** выбор любого **месяца и года**, нажатие на **каждый день отдельно**, режим быстрой разметки в 1 касание (*День, Ночь, 24ч, Подработка, Вых, Отп., Больн., Стереть*).
- **Гибкая оплата и налоги:** посменная / почасовая / оклад, ночные (+20%..+50%), переработки (×1.5 / ×2), праздники ×2, чаевые, премии, налог (0%, 4%, 6%, 13% или свой %).
- **Генератор графиков:** 2/2, 3/3, 5/2 (Пн–Пт), 1/3, 1/2, 4/2 или свой цикл — заполнение на **1, 3 или 12 месяцев**.
- **Несколько сотрудников:** переключение, добавление и редактирование прямо из шторки профиля.
- **Отчёты и экспорт:** табель в **Excel (`.xlsx`)** и готовый отчёт для начальника в Telegram / WhatsApp.

---

## 📲 Установка (v1.1.0 · сборка 2)

- **🌐 Веб-версия (PWA):** [manasyan99.github.io/GdeMoiDengi](https://manasyan99.github.io/GdeMoiDengi/)
- **🤖 Android APK:** [Скачать `GdeMoiDengi.apk`](https://github.com/manasyan99/GdeMoiDengi/releases/download/v1.1.0/GdeMoiDengi.apk)
- **🍏 iOS (iPhone / iPad):**
  - В 1 клик через Safari: [Скачать `GdeMoiDengi.mobileconfig`](https://github.com/manasyan99/GdeMoiDengi/releases/download/v1.1.0/GdeMoiDengi.mobileconfig)
  - Через AltStore / Sideloadly / TrollStore: [Скачать `GdeMoiDengi.ipa`](https://github.com/manasyan99/GdeMoiDengi/releases/download/v1.1.0/GdeMoiDengi.ipa)

---

## 🛠️ Локальная разработка

```bash
npm install
npm run dev
npm run build
```
