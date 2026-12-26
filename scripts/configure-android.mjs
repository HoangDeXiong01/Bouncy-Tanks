// Prepares the web files and patches the freshly generated Android project.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";

function replace(file, search, value) {
  const text = readFileSync(file, "utf8");
  if (!search.test(text)) throw new Error(`Pattern ${search} not found in ${file}`);
  writeFileSync(file, text.replace(search, () => value));
}

const page = "www/index.html";
if (existsSync("www/Phao_Nay.html")) copyFileSync("www/Phao_Nay.html", page);
if (!existsSync(page)) throw new Error("Upload the game as www/Phao_Nay.html first");
if (!readFileSync(page, "utf8").includes('src="native.js"'))
  replace(page, /<\/body>/, '<script src="native.js"></script>\n</body>');

if (process.argv[2] === "gradle") {
  const gradle = "android/app/build.gradle";
  replace(gradle, /versionCode 1\b/, "versionCode((System.getenv('VERSION_CODE') ?: '1').toInteger())");
  replace(gradle, /versionName "1\.0"/, "versionName(System.getenv('VERSION_NAME') ?: '1.0.0')");
  replace(
    gradle,
    /buildTypes \{\s*release \{\s*minifyEnabled true/,
    `signingConfigs {
        release {
            if (System.getenv('KEYSTORE_FILE')) {
                storeFile file(System.getenv('KEYSTORE_FILE'))
                storePassword System.getenv('KEYSTORE_PASSWORD')
                keyAlias System.getenv('KEY_ALIAS')
                keyPassword System.getenv('KEY_PASSWORD')
            }
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false`,
  );
}
