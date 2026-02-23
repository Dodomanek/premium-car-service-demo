#!/bin/bash

# Skript pro nastavení správných oprávnění na Wedosu

FTP_HOST="217961.w61.wedos.net"
FTP_USER="w217961_NEW"
FTP_REMOTE_DIR="/www"

echo "🔧 Nastavuji oprávnění souborů na Wedosu..."
echo ""
read -s -p "🔐 Zadejte FTP heslo: " FTP_PASS
echo ""
echo ""

lftp -u "$FTP_USER,$FTP_PASS" "$FTP_HOST" <<EOF
set ftp:ssl-allow no
set ftp:passive-mode on

cd $FTP_REMOTE_DIR

# Nastavit oprávnění pro složky
echo "📁 Nastavuji oprávnění pro složky..."
chmod 755 .
chmod 755 assets
chmod 755 images
chmod 755 logos
chmod 755 models
chmod 755 admin-tools

# Nastavit oprávnění pro všechny soubory
echo "📄 Nastavuji oprávnění pro soubory..."
chmod 644 index.html
chmod 644 .htaccess
chmod 644 _redirects
chmod 644 *.png
chmod 644 *.jpg
chmod 644 *.svg

# Nastavit oprávnění pro soubory v assets
cd assets
chmod 644 *.js
chmod 644 *.css
cd ..

bye
EOF

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Oprávnění byla úspěšně nastavena!"
    echo ""
    echo "🌐 Zkuste otevřít: http://vymenmotor.cz"
    echo ""
else
    echo ""
    echo "❌ Chyba při nastavování oprávnění."
    echo ""
fi
