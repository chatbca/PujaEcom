$env:JAVA_HOME = "C:\Users\dell\Java\jdk-17"
$env:ANDROID_HOME = "C:\Users\dell\Android\Sdk"
$env:PATH = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\cmdline-tools\latest\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"

Write-Host "Building Flutter release APK..."
flutter build apk --release --android-skip-build-dependency-validation
