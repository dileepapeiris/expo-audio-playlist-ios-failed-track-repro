import { StatusBar } from 'expo-status-bar';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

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

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>A failed track on iOS</Text>
      <Text style={styles.subtitle}>expo-audio · missing.mp3 answers 404</Text>

      {CASES.map((item) => (
        <Pressable key={item.id} style={styles.card}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardDetail}>{item.detail}</Text>
          <Text style={styles.cardExpected}>Expected: {item.expected}</Text>
        </Pressable>
      ))}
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
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#111827' },
  cardDetail: { fontSize: 13, color: '#4b5563', fontFamily: mono },
  cardExpected: { fontSize: 13, color: '#6b7280' },
});
