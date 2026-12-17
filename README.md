# X (Twitter) Maximum Video Resolution

A Chrome extension that automatically plays X videos at the highest available HLS resolution. A short **1080p** or **720p** label in the top right shows the actual playback resolution.

## Install

1. Download [X-Max.zip](https://github.com/emreceleke/X-Twitter-Maximum-Video-Resolution/releases/latest/download/X-Max.zip) and extract it to a permanent folder.
2. Open `chrome://extensions/` and enable **Developer mode**.
3. Click **Load unpacked** and select the folder containing manifest.json. For a source checkout, select the **extension** folder.
4. Reload open X tabs.

Click the extension in Chrome's Extensions menu and toggle **Show resolution**. This setting defaults to on and is saved locally. Turning it off hides only the label. Maximum quality remains active.

The popup and extension description follow the Chrome UI language. There are 25 locales covering 22 languages. Unsupported languages use English.

Use **Show rotate button** to hide or restore the control. Turning it off also resets rotated videos. Click the circular arrow beside Settings to rotate the picture clockwise by 90° per click. Four clicks restore the original orientation. If the player has no compatible controls, look in the upper right.

## How it works

On X pages, the extension filters supported master playlists from video.twimg.com as they are read via Fetch or XMLHttpRequest. It keeps the variant with the most pixels, breaking ties by bandwidth. The player may still say **Auto**. Lower qualities are unavailable while filtering is active, so slow connections may buffer. Direct MP4 files and unsupported playlists are left unchanged.

The label uses the shorter video dimension for both portrait and landscape playback. Only the two display preferences are stored. The extension sends no analytics and makes no requests of its own.

## Türkçe

X videolarında sunulan en yüksek HLS çözünürlüğünü otomatik seçer. [ZIP dosyasını indir](https://github.com/emreceleke/X-Twitter-Maximum-Video-Resolution/releases/latest/download/X-Max.zip), kalıcı bir klasöre çıkar ve Chrome'un Uzantılar sayfasında **Geliştirici modu** seçeneğini aç. **Paketlenmemiş öğe yükle** ile manifest.json dosyasının bulunduğu klasörü seç. Açık X sekmelerini yenile.

Uzantılar menüsünden **Çözünürlüğü göster** ayarını kapatırsan sağ üstteki etiket gizlenir. En yüksek kalite seçimi devam eder. Yavaş bağlantılarda video ara belleğe alınırken duraklayabilir.

**Döndürme düğmesini göster** ayarını kapattığında düğme gizlenir ve görüntü ilk konumuna döner. Ayarlar simgesinin yanındaki dairesel oka her tıkladığında video saat yönünde 90° döner. Dördüncü tıklamada ilk konumuna döner. Uyumlu oynatma çubuğu bulunamazsa düğme sağ üstte görünür.

Ayar menüsü ve uzantı açıklaması Chrome arayüzünün dilini kullanır. Desteklenmeyen dillerde İngilizce gösterilir.

## Tests

Run with Node.js 20 or newer.

    node tests/test.cjs
    node tests/check.cjs
    node tests/locales.cjs
    node tests/rotation.cjs

Independent project. Not affiliated with X Corp.
