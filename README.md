# Teams Electron Linux

An unofficial, Linux-only Electron app for [Microsoft Teams on the web](https://teams.cloud.microsoft/). It is not affiliated with Microsoft. The app keeps your sign-in session in its local profile. Only Teams pages can use the microphone, camera, and notifications. External links open in your default browser after you confirm.

## Download the AppImage (Linux x86_64)

Download the `.AppImage` from the [latest release](https://github.com/whiterabbit1983/teams-electron-linux/releases/latest). Make it executable with `chmod +x <filename>.AppImage`, then run it. You do not need Node.js to run the AppImage.

CI builds and tests the AppImage on every push and pull request. To publish a release, push a tag such as `v0.1.0` that matches the version in `package.json`. If the checks pass, CI creates a GitHub Release and attaches the AppImage. To build it locally on Linux x86_64, run `npm ci` followed by `npm run appimage`.

## Run from source

On a Linux desktop with Node.js 24:

```sh
npm ci
npm start
```

Signing in requires an internet connection and a Microsoft account. Organizations that use a third-party identity provider may have trouble signing in.

## Test and package

```sh
npm test
npm run pack
```

Run `teams-electron-linux` from `dist/teams-electron-linux-linux-<arch>/`. A successful GitHub Actions run also provides a Linux x64 archive: download the artifact, unzip it, then extract the `.tar.gz` inside.
