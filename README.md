# expo-audio: on iOS, `AudioPlaylist` sends no `error` event when a track fails

Reproduction for [expo/expo#55913](https://github.com/expo/expo/issues/55913).

On iOS, when a track in an `AudioPlaylist` fails to load, the playlist does not send an `error` in
`playlistStatusUpdate`. With a working track after it, the playlist skips to that track. With no
other track, nothing happens at all. An `AudioPlayer` with the same URL does send an `error`, so
the playlist is the odd one out.

![Three cases side by side](media/side-by-side.png)

## Versions

| | |
| --- | --- |
| expo | 58.1.4 |
| expo-audio | 58.0.12 |
| react-native | 0.88.2 |
| Device | iPhone 17 Pro Max simulator, iOS 26.5 |
| Xcode | 27.3 |
| Build | Release (`xcodebuild`), tested 12/22/26 |

## Run it

```sh
npm install
node server.js          # serves /tone.mp3, answers 404 for anything else
npx expo run:ios        # in a second terminal
```

The app uses `http://localhost:3000`, which the iOS simulator reaches on the host Mac.
