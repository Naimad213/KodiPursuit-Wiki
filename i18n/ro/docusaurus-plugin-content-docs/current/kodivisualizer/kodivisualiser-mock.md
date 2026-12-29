---
slug: /kodivisualiser-mock
title: KodiVisualizer cu robot simulat
sidebar_label: Robot simulat
description: "Rulează KodiVisualizer pe calculatorul tău cu un robot simulat, fără Control Hub."
keywords: ["simulator FTC", "robot simulat"]
---

Poți rula KodiVisualizer pe calculatorul tău cu un robot simulat. Nu ai nevoie de Control Hub, de robot sau de Wi-Fi ca să îl încerci.

## Ce îți trebuie {/* #what-you-need */}

- **Node 22.**
- Depozitul `KodiVisualiser` pe calculatorul tău.

## Pornește robotul simulat {/* #start-the-mock-robot */}

Deschide un terminal în folderul `visualizer` al depozitului, instalează pachetele și pornește robotul simulat:

```bash
cd visualizer
npm ci
npm run mock      # a simulated robot on localhost:8030
```

Lasă acest terminal pornit. Aplicația și robotul schimbă JSON printr-un WebSocket pe portul 8030, iar robotul simulat ține locul robotului în acest schimb.

## Pornește aplicația {/* #start-the-app */}

Deschide un **al doilea** terminal în același folder și rulează:

```bash
npm run dev       # the app on localhost:5173
```

Deschide `http://localhost:5173` în browser. Prima dată când o deschizi local, aplicația pornește deconectată, ca să nu afișeze la nesfârșit erori de conexiune cât planifici trasee. După ce te-ai conectat o dată, ține minte adresa și se conectează la încărcare. Verifică să scrie `localhost:8030` în caseta de adresă de sus și apasă **Connect**.

## Ce poți încerca {/* #what-to-try */}

- Pune waypoint-uri `goTo` pe teren și urmărește cum le parcurge urmăritorul.
- Schimbă o valoare de reglare în fila **Config** sau **Path** și urmărește cum se actualizează rularea.
- Oglindește un traseu pentru cealaltă alianță sau cealaltă jumătate de teren cu un singur clic.
- Salvează un traseu ca fișier `.kodi.json` sau exportă apelurile Java pentru KodiPursuit.

## Verifică-ți modificările {/* #check-your-changes */}

Dacă modifici aplicația, rulează-i verificările:

```bash
npm run check && npm test && npm run build
```

:::note[Ține minte]

Robotul simulat este o simulare. Șasiul lui nu are inerție, cădere de tensiune sau alunecare a roților, deci un robot real rămâne în urma lui.

:::

**Pașii următori:** când ești gata pentru robotul real, vezi [Modificarea constantelor în KodiVisualizer](./kodivisualiser-constants.md).
