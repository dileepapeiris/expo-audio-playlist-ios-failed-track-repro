# expo-audio: on iOS, `AudioPlaylist` sends no `error` event when a track fails

Reproduction for [expo/expo#55913](https://github.com/expo/expo/issues/55913).

On iOS, when a track in an `AudioPlaylist` fails to load, the playlist does not send an `error` in
`playlistStatusUpdate`. With a working track after it, the playlist skips to that track. With no
other track, nothing happens at all. An `AudioPlayer` with the same URL does send an `error`, so
the playlist is the odd one out.

![Three cases side by side](media/side-by-side.png)
