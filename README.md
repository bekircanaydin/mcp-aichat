# OFAPI Chat Loop Animations

Next.js ve React ile hazırlanmış dört MCP AI sohbet animasyonu.

## Kurulum

```bash
pnpm install
pnpm dev
```

Uygulamayı `http://localhost:3000` adresinden açabilirsiniz.

## Varyasyonlar

- `WhatDidWeMissChatLoop`
- `WhichChattersMadeUsMoneyChatLoop`
- `GiveMeTodaysOwnerBriefChatLoop`
- `WhoShouldGetMorePromoBudgetChatLoop`

Gösterilecek varyasyonu değiştirmek için `app/page.tsx` dosyasındaki component importunu ve kullanımını güncelleyin.

## Komutlar

- `pnpm dev` — geliştirme sunucusu
- `pnpm build` — production build
- `pnpm start` — production sunucusu
- `pnpm lint` — kod kontrolü
- `pnpm typecheck` — TypeScript kontrolü

## Vercel'e Deploy

Projeyi Vercel'e aktarırken proje kökü olarak `package.json` dosyasının bulunduğu
klasörü seçin. Framework Preset `Next.js` olmalı. Build Command ve Install
Command proje içindeki `vercel.json` dosyasından otomatik alınır.

Vercel panelinde daha önce özel bir Output Directory tanımlandıysa değeri
temizleyip varsayılan durumda bırakın; Next.js için `public` veya `out` seçmeyin.
