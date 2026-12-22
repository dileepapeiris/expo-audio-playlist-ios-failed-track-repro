import { createAudioPlayer, createAudioPlaylist } from 'expo-audio';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const SERVER_URL = 'http://localhost:3000';
const MISSING = `${SERVER_URL}/missing.mp3`;
const TONE = `${SERVER_URL}/tone.mp3`;

type CaseId = 'playlist-two' | 'playlist-one' | 'player';

const CASES: { id: CaseId; title: string; detail: string; expected: string }[] = [
  {
    id: 'playlist-two',
    title: 'Playlist: missing + tone',
    detail: 'AudioPlaylist with [missing.mp3, tone.mp3]',
    expected: 'error for track 0',
  },
  {
    id: 'playlist-one',
    title: 'Playlist: missing only',
    detail: 'AudioPlaylist with [missing.mp3]',
    expected: 'error for track 0',
  },
  {
    id: 'player',
    title: 'Player: missing (control)',
    detail: 'AudioPlayer with missing.mp3',
    expected: 'error',
  },
];

type Run = { caseId: CaseId; startedAt: number; lines: string[]; errors: number };

export default function App() {
  const [run, setRun] = useState<Run | null>(null);
  const cleanup = useRef<() => void>(() => {});

  useEffect(() => () => cleanup.current(), []);

  const start = (caseId: CaseId) => {
    cleanup.current();
    const startedAt = Date.now();
    setRun({ caseId, startedAt, lines: [], errors: 0 });

    const log = (line: string, isError = false) => {
      const ms = String(Date.now() - startedAt).padStart(5, ' ');
      setRun((current) =>
        current && current.startedAt === startedAt
          ? {
              ...current,
              lines: [...current.lines, `+${ms} ms  ${line}`],
              errors: current.errors + (isError ? 1 : 0),
            }
          : current
      );
    };

    if (caseId === 'player') {
      const player = createAudioPlayer(null);
      let wasLoaded = false;
      const subscription = player.addListener('playbackStatusUpdate', (status) => {
        if (status.error) {
          log(`error ${JSON.stringify(status.error)}`, true);
        }
        if (status.isLoaded !== wasLoaded) {
          wasLoaded = status.isLoaded;
          log(`isLoaded: ${status.isLoaded}`);
        }
      });
      log('replace(missing.mp3), play()');
      player.replace(MISSING);
      player.play();
      cleanup.current = () => {
        subscription.remove();
        player.remove();
      };
      return;
    }

    const playlist = createAudioPlaylist();
    let wasPlaying = false;
    const statusSubscription = playlist.addListener('playlistStatusUpdate', (status) => {
      const { error } = status as typeof status & { error?: unknown };
      if (error) {
        log(`error ${JSON.stringify(error)}`, true);
      }
      if (status.playing !== wasPlaying) {
        wasPlaying = status.playing;
        log(`playing: ${status.playing}, track ${status.currentIndex}`);
      }
    });
    const trackSubscription = playlist.addListener('trackChanged', (event) => {
      log(`trackChanged ${event.previousIndex} -> ${event.currentIndex}`);
    });
    const sources = caseId === 'playlist-two' ? [MISSING, TONE] : [MISSING];
    log(`add ${sources.map((uri) => uri.split('/').pop()).join(', ')}, play()`);
    sources.forEach((uri) => playlist.add({ uri }));
    playlist.play();
    cleanup.current = () => {
      statusSubscription.remove();
      trackSubscription.remove();
      playlist.destroy();
    };
  };

  const active = CASES.find((item) => item.id === run?.caseId);

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>A failed track on iOS</Text>
      <Text style={styles.subtitle}>expo-audio · missing.mp3 answers 404</Text>

      {CASES.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => start(item.id)}
          style={({ pressed }) => [
            styles.card,
            run?.caseId === item.id && styles.cardActive,
            pressed && styles.cardPressed,
          ]}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardDetail}>{item.detail}</Text>
          <Text style={styles.cardExpected}>Expected: {item.expected}</Text>
        </Pressable>
      ))}

      {run && active ? (
        <View style={styles.result}>
          <View style={styles.resultHeader}>
            <Text style={styles.resultTitle}>{active.title}</Text>
            <Text style={[styles.badge, run.errors > 0 ? styles.badgeOk : styles.badgeBad]}>
              {run.errors > 0 ? `${run.errors} error event(s)` : 'no error event'}
            </Text>
          </View>
          <ScrollView style={styles.log}>
            {run.lines.map((line, index) => (
              <Text key={index} style={styles.line}>
                {line}
              </Text>
            ))}
          </ScrollView>
        </View>
      ) : (
        <Text style={styles.hint}>Tap a case. Start `node server.js` first.</Text>
      )}
      <StatusBar style="dark" />
    </View>
  );
}

const mono = Platform.select({ ios: 'Menlo', default: 'monospace' });

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f4f5f7', padding: 16, paddingTop: 72, gap: 10 },
  title: { fontSize: 24, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 14, color: '#6b7280', marginBottom: 6 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: 3,
  },
  cardActive: { borderColor: '#2563eb' },
  cardPressed: { opacity: 0.7 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#111827' },
  cardDetail: { fontSize: 13, color: '#4b5563', fontFamily: mono },
  cardExpected: { fontSize: 13, color: '#6b7280' },
  result: { flex: 1, backgroundColor: '#111827', borderRadius: 14, padding: 14, marginTop: 6 },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  resultTitle: { color: '#f9fafb', fontSize: 15, fontWeight: '600' },
  badge: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  badgeOk: { backgroundColor: '#bbf7d0', color: '#14532d' },
  badgeBad: { backgroundColor: '#fecaca', color: '#7f1d1d' },
  log: { flex: 1 },
  line: { color: '#e5e7eb', fontFamily: mono, fontSize: 12, lineHeight: 18 },
  hint: { textAlign: 'center', color: '#6b7280', marginTop: 20 },
});
