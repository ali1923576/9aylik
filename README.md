# 9 Aylık 3D | Arkadaş Maçı

2–5 kişi, ayrı telefon veya bilgisayarlardan aynı maç. Boş yerleri botlar doldurur. Tek dokunuş, ikileme, kaleciye ay yazılması ve sağ/sol/alt kenardan sekme korunur. Botlar pas isterken gerçek oyunculara öncelik verir. Tek kişilik sürüm de menüden açılır.

## Aynı Wi-Fi'da dene

1. ZIP'i aç. Bilgisayarda Node.js 22 veya daha yeni bir sürüm olsun.
2. Bu klasörde `npm start` çalıştır. Paket kurulumu gerekmez.
3. Bilgisayarda `http://localhost:8080` adresini aç. Telefonlarda `localhost` yerine bilgisayarın yerel IP adresini kullan (örnek: `http://192.168.1.20:8080`). Telefonlar aynı Wi-Fi'da olmalı. Gerekirse güvenlik duvarında yalnızca özel ağ için Node.js'e izin ver.
4. **Oda aç** → **Daveti paylaş** → arkadaşların katılınca **Maçı başlat**. Daveti telefondan ya da bilgisayarın yerel IP adresiyle açtığın sayfadan kopyala; `localhost` bağlantısı başka cihazda çalışmaz.

## Farklı internet bağlantılarından oyna

1. ZIP içeriğini bir GitHub deposuna yükle. `package.json` ve `server.cjs` deponun kökünde olsun.
2. Render'da **New → Web Service** seç, depoyu bağla. Runtime: **Node**. Build Command: `npm install`. Start Command: `npm start`. Health Check Path: `/health`. Tek sunucu örneği kullan.
3. Oluşan HTTPS adresini aç, oda oluştur ve **Daveti paylaş** ile WhatsApp'tan paylaş.

Render kılavuzu: https://render.com/docs/web-services

Netlify Drop'a sadece HTML yüklemek bu sürüm için yeterli değildir. Oda ve maçlar sunucu belleğinde tutulur; sunucu yeniden başlatılırsa silinir. Bu paket henüz internette yayınlanmış bir oyun adresi içermez.

## Kontroller

Sol joystick: hareket. **PAS**: top yakındaysa tek pas, uzaktaysa pas iste. **ŞUT**: basılı tut ve bırak. Kaleciyken **KURTAR** düğmesi görünür. Klavyede WASD/yön tuşları, E (pas), Boşluk (şut/kurtarış).

`npm test` iki ayrı istemciyle oda, ortak hareket, şut, skor, sekme ve oda sahibi devrini sınar.

## Mobil davet

Lobide büyük oda kodunu **Kodu kopyala** ile, bağlantıyı **Linki kopyala** ile al. **Daveti paylaş** desteklenen telefonlarda sistem paylaşım menüsünü açar; destek yoksa bağlantıyı kopyalamayı dener. Arkadaşın bağlantıyı açtığında kod otomatik dolar. Katılım alanına kod veya tam bağlantı da yapıştırılabilir.

## Hazir Render Blueprint ile yayin

Bu paketin icindeki dosyalari GitHub deposunun kokune yukle (`render.yaml`, `package.json`, `server.cjs` ve `public/` ayni seviyede). Render Dashboard'da **New > Blueprint** ile depoyu bagla ve **Deploy Blueprint** sec. Ayarlari elle girmek gerekmez. Hizmet yayina girince Render'in verdigi `onrender.com` adresini telefonda ac. Oda acip davet baglantisini paylas. Oda ve skorlar tek sunucu surecinin bellegindedir; birden fazla sunucu ornegi kullanma. Ucretsiz hizmet bostayken uyuyabilir ve ilk acilis gecikebilir.
