#!/bin/sh
# 開発用：アセットのバージョン番号を上げてキャッシュを更新する
cur=$(grep -o 'style.css?v=[0-9]*' index.html | head -1 | sed 's/.*v=//')
next=$((cur+1))
sed -i '' "s/?v=$cur/?v=$next/g" index.html sw.js
sed -i '' "s/ameiro-v[0-9]*/ameiro-v$next/" sw.js
echo "v$cur -> v$next"
