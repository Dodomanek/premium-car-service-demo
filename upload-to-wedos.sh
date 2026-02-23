#!/bin/bash

# Skript pro nahrání webu na Wedos přes FTP
# Použití: ./upload-to-wedos.sh

echo "🚀 Nahrávání webu na Wedos..."
echo ""

# FTP údaje
FTP_HOST="217961.w61.wedos.net"
FTP_USER="w217961_NEW"
FTP_PASS="q=E5-2sX7mR"
FTP_REMOTE_DIR="/"
LOCAL_DIR="/Users/admin/Downloads/www.vymenmotor.cz/modern-vymenmotor/dist"

eval "$(brew shellenv)"

# Zajištění nejnovějšího PHP skriptu v dist složce
cp "/Users/admin/Downloads/www.vymenmotor.cz/modern-vymenmotor/public/send-email.php" "$LOCAL_DIR/send-email.php"
cp "/Users/admin/Downloads/www.vymenmotor.cz/modern-vymenmotor/public/send-mail-new.php" "$LOCAL_DIR/send-mail-new.php"
cp "/Users/admin/Downloads/www.vymenmotor.cz/modern-vymenmotor/public/auto-hajek-logo-v2.png" "$LOCAL_DIR/auto-hajek-logo-v2.png"
cp -r "/Users/admin/Downloads/www.vymenmotor.cz/modern-vymenmotor/public/phpmailer" "$LOCAL_DIR/phpmailer"

# Kontrola, zda existuje dist složka
if [ ! -d "$LOCAL_DIR" ]; then
    echo "❌ Chyba: Složka $LOCAL_DIR neexistuje!"
    exit 1
fi

echo "📁 Lokální složka: $LOCAL_DIR"
echo "🌐 FTP server: $FTP_HOST"
echo "👤 Uživatel: $FTP_USER"
echo "📂 Vzdálená složka: $FTP_REMOTE_DIR"
echo ""
echo "🚀 Spouštím automatické nahrávání..."
echo ""

# Kontrola, zda je nainstalovaný lftp
if ! command -v lftp &> /dev/null; then
    echo "⚠️  lftp není nainstalovaný. Instaluji..."
    brew install lftp
fi

echo "🔄 Připojuji se na FTP..."
echo ""

# FTP příkazy
lftp -u "$FTP_USER,$FTP_PASS" "$FTP_HOST" <<EOF
set ftp:ssl-allow no
set ftp:passive-mode on

# Přejít do vzdálené složky
cd $FTP_REMOTE_DIR

# Smazat všechny soubory a složky
echo "🗑️  Mažu staré soubory..."
rm -rf *

# Nahrát nové soubory
echo "📤 Nahrávám nové soubory..."
lcd $LOCAL_DIR
mirror --reverse --verbose --delete --parallel=10 ./ ./

# Nastavit oprávnění
echo "🔧 Nastavuji oprávnění..."
chmod 755 .
chmod -R 644 *
chmod 755 assets images logos models admin-tools optimized sitemap.xml .htaccess index.html

bye
EOF

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Hotovo! Web byl úspěšně nahrán na Wedos."
    echo ""
    echo "🌐 Zkuste otevřít: http://vymenmotor.cz"
    echo ""
else
    echo ""
    echo "❌ Chyba při nahrávání. Zkontrolujte FTP údaje a zkuste to znovu."
    echo ""
fi
