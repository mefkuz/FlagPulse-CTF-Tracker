const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const ask = (question) => new Promise(resolve => rl.question(question, resolve));

async function main() {
  console.log('\n=============================================================');
  console.log('🚀 FlagPulse Setup / Kurulum Sihirbazı');
  console.log('=============================================================\n');
  console.log('FlagPulse: Automated CTF Flag Tracker & Discord Analytics Engine\n');
  console.log('Lütfen aşağıdaki bilgileri doldurun (Please fill in the following):\n');

  const token = await ask('1. Discord Bot Token (DISCORD_TOKEN): ');
  const clientId = await ask('2. Discord Bot Client ID (For Invite Link): ');
  const password = await ask('3. Dashboard Admin Şifresi / Password (DASHBOARD_PASSWORD): ');
  let port = await ask('4. Sunucu Portu / Server Port [Default: 3000]: ');

  if (!port.trim()) port = '3000';

  const envContent = `DISCORD_TOKEN=${token.trim()}
DASHBOARD_PASSWORD=${password.trim()}
PORT=${port.trim()}
`;

  fs.writeFileSync(path.join(__dirname, '.env'), envContent);
  console.log('\n✅ .env dosyası başarıyla oluşturuldu! (.env file created successfully!)');

  console.log('\n=============================================================');
  console.log('📋 SONRAKİ ADIMLAR / NEXT STEPS:');
  console.log('=============================================================');
  console.log('1. Discord Developer Portal\'a gidin (Go to Discord Dev Portal):');
  console.log('   👉 https://discord.com/developers/applications');
  console.log('\n2. Bot ayarlarından şu Intents\'leri aktif edin (Enable these Intents in Bot tab):');
  console.log('   🟢 MESSAGE CONTENT INTENT');
  console.log('   🟢 SERVER MEMBERS INTENT');
  console.log('\n3. Botunuzu sunucuya eklemek için aşağıdaki linki kullanın (Use this link to invite your bot):');
  
  if (clientId.trim()) {
    console.log(`   👉 https://discord.com/oauth2/authorize?client_id=${clientId.trim()}&scope=bot&permissions=274878024704`);
  } else {
    console.log('   👉 https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&scope=bot&permissions=274878024704');
  }

  console.log('\n🚀 BAŞLATMAK İÇİN / TO START:');
  console.log('   npm install');
  console.log('   npm start   (veya / or: node server.js)');
  console.log(`\n🌐 Dashboard: http://localhost:${port}`);
  console.log('=============================================================\n');

  rl.close();
}

main();
