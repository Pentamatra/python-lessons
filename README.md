# 🌌 PyEvren v2 — Python Öğrenme Evreni

Three.js 3D uzay sahnesi, GSAP animasyonları ve adım adım Python dersleri.

## Kurulum

```powershell
node scripts/kur.js
```

Kurulan kütüphaneler: **Three.js**, **GSAP**, **Lenis**

## Başlatma

```powershell
powershell -ExecutionPolicy Bypass -File baslat.ps1
```

Tarayıcıda `http://localhost:8080` açılır.

## v2 Yenilikleri

- **3D uzay sahnesi** — Hero, harita ve ders ekranlarında canlı gezegenler
- **GSAP animasyonları** — Sayfa geçişleri, modal, kart stagger efektleri
- **4 aşamalı dersler** — Hikaye → Öğren → Uygula → Görev
- **Detaylı içerik** — Analojiler, adım kartları, sık hatalar, çalıştırılabilir örnekler
- **Kaptan Nova** — Hikaye rehberi

## Ders Yapısı

| Aşama | İçerik |
|-------|--------|
| 1. Hikaye | Kaptan Nova anlatımı, analoji, hedefler |
| 2. Öğren | Kavram, adım kartları, sık hatalar |
| 3. Uygula | Çalıştırılabilir kod örnekleri |
| 4. Görev | Ana Python görevi + ipuçları |

## Teknolojiler

- Three.js 0.172 — 3D grafikler
- GSAP 3.12 — animasyonlar
- Lenis — yumuşak kaydırma (hazır)
- Pyodide — tarayıcıda Python
- Vanilla JS — framework yok
