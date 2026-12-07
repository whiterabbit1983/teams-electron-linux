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

## Unread count in the system tray

The tray icon shows the unread count from the Teams window title, even when the window is minimized. When the count disappears, the badge clears. The badge shows **99+** for larger counts; the tooltip shows the value Teams reported. If Teams omits the count, the app does not estimate it from notifications.

Use the tray menu to open the window or quit. Closing the main window quits the app. On GNOME, you may need an AppIndicator extension to see the icon.

## Message notifications

Keep the app open or minimized. For standard Teams notifications, turn on chat banners in Teams notification settings. These banners use the Linux desktop notification service: allow notifications in your desktop settings and turn off Do Not Disturb if you want to see them.

The app also shows its own popup when the unread count in the window title increases. The popup shows the count, not the message text. It does not need a system notification service or take keyboard focus. Click it to open Teams, click **×** to dismiss it, or let it disappear after 8 seconds.

![Example popup showing three unread messages](docs/message-popup.png)

To preview the popup, choose **Проверить всплывающее уведомление** (Test popup notification) from the tray menu. To turn popups off for the current session, uncheck **Всплывающие уведомления** (Popup notifications). On Wayland, the compositor controls the popup position. If the count does not change, for example when it stays at `99+`, the app does not show another popup.

## Screen sharing

In a meeting, click **Share**, then choose a screen or window. On X11, select the source from the app menu. On Wayland, a system picker may appear first; this requires PipeWire, `xdg-desktop-portal`, and the portal backend for your desktop. Confirm the selected source in the app menu. Canceling does not start sharing. Use the Teams meeting controls to stop sharing.

Screen sharing sends video but not Linux system audio. Your meeting microphone works separately. Available features depend on your account, your organization's policies, and what Microsoft supports in Teams on the web. The app does not provide every feature of the native client.
