#!/data/user/0/com.agy/files/usr/bin/bash
set -e

PROJECT="/data/user/0/com.agy/files/.gemini/antigravity-app/scratch/gdemoidengi-apk/app"
KEYSTORE="$PROJECT/release.keystore"
ANDROID_JAR="/data/user/0/com.agy/files/usr/share/java/android.jar"
FRAMEWORK_RES="/system/framework/framework-res.apk"

export PATH="/data/user/0/com.agy/files/usr/lib/jvm/java-21-openjdk/bin:/data/user/0/com.agy/files/usr/bin:$PATH"

mkdir -p "$PROJECT/gen"
mkdir -p "$PROJECT/bin/classes"

rm -f "$PROJECT/bin/app-unsigned.apk" "$PROJECT/bin/GdeMoiDengi.apk" "$PROJECT/bin/classes.dex"

# 1. Generate R.java with framework-res.apk
echo "==> 1. Generating R.java..."
aapt package -f -m \
    -J "$PROJECT/gen" \
    -M "$PROJECT/src/main/AndroidManifest.xml" \
    -S "$PROJECT/src/main/res" \
    -I "$FRAMEWORK_RES"

# 2. Compile Java classes
echo "==> 2. Compiling Java classes..."
javac -cp "$ANDROID_JAR" -d "$PROJECT/bin/classes" --release 8 \
    "$PROJECT/gen/com/agy/gdemoidengi/R.java" \
    "$PROJECT/src/main/java/com/agy/gdemoidengi/AlarmReceiver.java" \
    "$PROJECT/src/main/java/com/agy/gdemoidengi/MainActivity.java"

# 3. D8 with min-api 26
echo "==> 3. Running D8 Dexer..."
d8 --min-api 26 --output "$PROJECT/bin" \
    --lib "$ANDROID_JAR" \
    $(find "$PROJECT/bin/classes" -name "*.class")

# 4. Package resources and assets with AAPT
echo "==> 4. Packaging APK with AAPT..."
aapt package -f \
    -M "$PROJECT/src/main/AndroidManifest.xml" \
    -S "$PROJECT/src/main/res" \
    -A "$PROJECT/src/main/assets" \
    -I "$FRAMEWORK_RES" \
    --min-sdk-version 26 \
    --target-sdk-version 35 \
    -F "$PROJECT/bin/app-unsigned.apk"

# 5. Add classes.dex into APK
echo "==> 5. Adding classes.dex to APK..."
(cd "$PROJECT/bin" && zip -u app-unsigned.apk classes.dex)

# 6. Sign APK with apksigner (v1, v2, v3)
echo "==> 6. Signing APK with apksigner..."
apksigner sign --ks "$KEYSTORE" \
    --ks-key-alias gdemoidengi \
    --ks-pass pass:password \
    --key-pass pass:password \
    --out "$PROJECT/bin/GdeMoiDengi.apk" \
    "$PROJECT/bin/app-unsigned.apk"

# 7. Copy to user Download and Documents
echo "==> 7. Copying APK to Download and Documents folders..."
mkdir -p /storage/emulated/0/Download /storage/emulated/0/Documents
cp "$PROJECT/bin/GdeMoiDengi.apk" /storage/emulated/0/Download/GdeMoiDengi.apk 2>/dev/null || true
cp "$PROJECT/bin/GdeMoiDengi.apk" /storage/emulated/0/Documents/GdeMoiDengi.apk 2>/dev/null || true
mkdir -p /data/user/0/com.agy/files/.gemini/antigravity-app/scratch/gdemoidengi/public
cp "$PROJECT/bin/GdeMoiDengi.apk" /data/user/0/com.agy/files/.gemini/antigravity-app/scratch/gdemoidengi/public/GdeMoiDengi.apk

# 8. Verify
echo "==> 8. Verifying APK..."
aapt dump badging "$PROJECT/bin/GdeMoiDengi.apk" | grep -E "package|sdk"
ls -lh "$PROJECT/bin/GdeMoiDengi.apk"
echo "==> BUILD COMPLETED SUCCESSFULLY!"
