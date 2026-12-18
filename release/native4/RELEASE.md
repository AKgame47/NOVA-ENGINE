# Nova Engine 0.7 Native 4 for Linux x86-64

This is an unsigned development build. It contains the editor, project tools and the Linux release template. The experimental Nova AI Bridge 0.2.0 is a separate project plugin and is not bundled in this installer.

## Install

Download `Nova-Setup-linux-0.7-native4-x64.run` and `SHA256SUMS` from the same release. Back up existing projects and close the editor before installing. From the download directory, run the following commands. Stop if the checksum fails.

```sh
sha256sum --check SHA256SUMS &&
chmod u+x Nova-Setup-linux-0.7-native4-x64.run &&
./Nova-Setup-linux-0.7-native4-x64.run
```

For CPU rendering append `--cpu` to the installer command. Use a graphical Linux desktop with X11 or XWayland and working graphics drivers. The software rendering path requires Mesa llvmpipe. Allow 3 GiB of disk space plus space for your projects. The installer uses tar and xz, and does not require sudo.

## Renderer and compatibility

The editor uses its own Blender 4.5.18 LTS runtime. For offline setup, put the complete Native 3 Linux installer or the original `blender-4.5.18-linux-x64.tar.xz` next to the Native 4 installer. Otherwise setup needs curl, internet access and a roughly 378 MB runtime download. The installer checks the runtime checksum before extraction.

The recorded project migration used a copy of a Native 3 project with a cached renderer. A fresh runtime download on another machine remains unverified. This build does not include a Windows or Android editor.

The GitHub-generated source archives reflect the tagged repository only. Use the separately attached core and studio source archives for this build.
