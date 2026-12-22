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

## What the app does

`server.js` serves a 6-second tone, `audio/tone.mp3`, at `/tone.mp3`, with byte ranges for
AVPlayer. Every other path, such as `/missing.mp3`, answers `404`. Each request is logged.

The screen has three cases. Each one starts fresh, attaches its listeners first, and then loads:

| Case | What it does | Expected |
| --- | --- | --- |
| Playlist: missing + tone | `AudioPlaylist`, `add(missing.mp3)`, `add(tone.mp3)`, `play()` | `error` for track 0 |
| Playlist: missing only | `AudioPlaylist`, `add(missing.mp3)`, `play()` | `error` for track 0 |
| Player: missing (control) | `AudioPlayer`, `replace(missing.mp3)`, `play()` | `error` |

The dark panel logs every `error`, `trackChanged` and change to `playing`, with the time since
the tap. The badge says whether any `error` event arrived.

## Results

Two runs of each case, each from a fresh app launch. The server answered `404` every time.

| Case | Run 1 | Run 2 | What the app logged |
| --- | --- | --- | --- |
| Playlist: missing + tone | no error | no error | `trackChanged 0 -> 1`, `playing: true, track 1`, then `playing: false` after the tone ends |
| Playlist: missing only | no error | no error | nothing after `play()`, no event of any kind |
| Player: missing (control) | error | error | `error "The requested URL was not found on this server."` after ~40 ms |

So the bug reproduces 4 of 4 times for the playlist, and the control works 2 of 2 times.

## Media

| File | What it shows |
| --- | --- |
| [01-home.png](media/01-home.png) | The app before a tap |
| [02-playlist-missing-then-tone.mp4](media/02-playlist-missing-then-tone.mp4) / [.png](media/02-playlist-missing-then-tone.png) | Run 1, track 0 skipped with no error |
| [03-playlist-missing-only.mp4](media/03-playlist-missing-only.mp4) / [.png](media/03-playlist-missing-only.png) | Run 1, no event at all |
| [04-player-missing-control.mp4](media/04-player-missing-control.mp4) / [.png](media/04-player-missing-control.png) | Run 1, `AudioPlayer` sends the error |
| [05](media/05-run-2-playlist-missing-then-tone.mp4), [06](media/06-run-2-playlist-missing-only.mp4), [07](media/07-run-2-player-missing-control.mp4) | Run 2 of the same three cases, with screenshots |
| [run-1.gif](media/run-1.gif) | Run 1 of all three cases side by side |
| [server-log.txt](media/server-log.txt) | Server requests for every run |
| [tap-log.txt](media/tap-log.txt) | When each case was tapped |
| [environment.txt](media/environment.txt) | Versions of the tools and packages |

![Run 1](media/run-1.gif)

## Likely cause

In `packages/expo-audio/ios/AudioPlaylist.swift` (`ios/ExpoAudio/AudioPlaylist.swift` on `main`),
the observer of `currentItem?.status` only handles `.readyToPlay`:

```swift
ref.publisher(for: \.currentItem?.status)
  .sink { [weak self] status in
    guard let self, let status else {
      return
    }
    if status == .readyToPlay {
      self.updateStatus { $0.isLoaded = true }
    }
  }
```

`.failed` is ignored, and `AVQueuePlayer` then drops the failed item and moves on. `AudioPlayer.swift`
handles the same case with `if status == .failed { self.updateStatus(with: ["error": ...]) }`,
which is why the control works. `AudioPlaylistStatus` in TypeScript also has no `error` field.

Not tested here: a track that fails in the middle of playback, which posts
`AVPlayerItemFailedToPlayToEndTime`. The playlist does not observe that notification either.

## Workaround

None inside `AudioPlaylist`. To detect a failed source on iOS today, load it in an `AudioPlayer`
first, or check that `trackChanged` jumped past an index you expected to play.
