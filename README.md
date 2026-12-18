# X (Twitter) Maximum Video Quality

A Chrome extension that automatically plays X videos at the highest available HLS quality. A short **1080p** or **720p** label in the top right shows the actual playback quality.

## Install

1. Download [X-Max.zip](https://github.com/emreceleke/X-Twitter-Maximum-Video-Quality/releases/latest/download/X-Max.zip) and extract it to a permanent folder.
2. Open `chrome://extensions/` and enable **Developer mode**.
3. Click **Load unpacked** and select the folder containing manifest.json. For a source checkout, select the **extension** folder.
4. Reload open X tabs.

Click the extension in Chrome's Extensions menu and toggle **Show quality**. This setting defaults to on and is saved locally. Turning it off hides only the label. Maximum quality remains active.

The popup and extension description follow the Chrome UI language. There are 25 locales covering 22 languages. Unsupported languages use English.

Use **Show rotate button** to hide or restore the control. Turning it off also resets rotated videos. Click the circular arrow beside Settings to rotate the picture clockwise by 90° per click. Four clicks restore the original orientation. Choose **Show in playback controls** (default) or **Show in the top right**. Switching positions preserves the current angle. In either position the button hides when the pointer leaves the player. Keyboard focus and touch controls remain available.

## How it works

On X pages, the extension filters supported master playlists from video.twimg.com as they are read via Fetch or XMLHttpRequest. It keeps the variant with the most pixels, breaking ties by bandwidth. The player may still say **Auto**. Lower qualities are unavailable while filtering is active, so slow connections may buffer. Direct MP4 files and unsupported playlists are left unchanged.

The label uses the shorter video dimension for both portrait and landscape playback. Display preferences are saved locally. The extension sends no analytics and makes no requests of its own.

## Türkçe

X videolarında sunulan en yüksek video kalitesini otomatik seçer. [ZIP dosyasını indir](https://github.com/emreceleke/X-Twitter-Maximum-Video-Quality/releases/latest/download/X-Max.zip), kalıcı bir klasöre çıkar ve Chrome'un Uzantılar sayfasında **Geliştirici modu** seçeneğini aç. **Paketlenmemiş öğe yükle** ile manifest.json dosyasının bulunduğu klasörü seç. Açık X sekmelerini yenile.

Uzantılar menüsünden **Kaliteyi göster** ayarını kapatırsan sağ üstteki etiket gizlenir. En yüksek kalite seçimi devam eder. Yavaş bağlantılarda video ara belleğe alınırken duraklayabilir.

**Döndürme düğmesini göster** ayarını kapattığında düğme gizlenir ve görüntü ilk konumuna döner. Ayarlar simgesinin yanındaki dairesel oka her tıkladığında video saat yönünde 90° döner. Dördüncü tıklamada ilk konumuna döner. Düğme açıkken **Oynatma çubuğunda göster** (varsayılan) veya **Sağ üstte göster** seçeneklerinden birini seçebilirsin. Konumu değiştirdiğinde videonun açısı korunur. Her iki konumda da fare oynatıcıdan çıkınca düğme gizlenir. Klavye ve dokunmatik ekran desteği devam eder.

Ayar menüsü ve uzantı açıklaması Chrome arayüzünün dilini kullanır. Desteklenmeyen dillerde İngilizce gösterilir.

## Tests

Run with Node.js 20 or newer.

    node tests/test.cjs
    node tests/check.cjs
    node tests/locales.cjs
    node tests/rotation.cjs

Independent project. Not affiliated with X Corp.
