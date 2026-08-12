#!/bin/bash

echo "============================================================="
echo "📦 Installing Dependencies / Bağımlılıklar Yükleniyor..."
echo "============================================================="
npm install

echo ""
echo "⚙️ Starting Setup Wizard / Kurulum Sihirbazı Başlatılıyor..."
node setup.js
