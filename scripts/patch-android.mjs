// Run after `npx cap add android`: adds the in-app updater and sets the build number.
// Usage: node scripts/patch-android.mjs <buildNumber>
import fs from "node:fs";
const build = parseInt(process.argv[2] || "1", 10);
const app = "android/app";
const javaDir = `${app}/src/main/java/com/zyovex/dashboard`;
fs.copyFileSync("native/ApkUpdaterPlugin.java", `${javaDir}/ApkUpdaterPlugin.java`);

const mainPath = `${javaDir}/MainActivity.java`;
let main = fs.readFileSync(mainPath, "utf8");
if (!main.includes("registerPlugin(ApkUpdaterPlugin.class)")) {
  main = main.replace("super.onCreate(savedInstanceState);", "registerPlugin(ApkUpdaterPlugin.class);\n        super.onCreate(savedInstanceState);");
  if (!main.includes("registerPlugin(ApkUpdaterPlugin.class)")) throw new Error("Could not register the updater in MainActivity");
  fs.writeFileSync(mainPath, main);
}

const manPath = `${app}/src/main/AndroidManifest.xml`;
let man = fs.readFileSync(manPath, "utf8");
if (!man.includes("REQUEST_INSTALL_PACKAGES")) {
  man = man.replace('<uses-permission android:name="android.permission.INTERNET" />', '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />');
  if (!man.includes("REQUEST_INSTALL_PACKAGES")) throw new Error("Could not add the install permission");
  fs.writeFileSync(manPath, man);
}

const gPath = `${app}/build.gradle`;
let g = fs.readFileSync(gPath, "utf8");
g = g.replace(/versionCode \d+/, `versionCode ${build}`).replace(/versionName "[^"]*"/, `versionName "1.0.${build}"`);
if (!g.includes(`versionCode ${build}`)) throw new Error("Could not set the version");
fs.writeFileSync(gPath, g);
console.log(`Android project patched for build ${build}`);
