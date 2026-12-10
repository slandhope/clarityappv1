import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { habitsOn, pointsFor, weekAverage, weekScores } from "./pulse";
import { toggleHabit, usePulse } from "./usePulse";

const { width } = Dimensions.get("window");
const ACCENT = "#c4b5fd";
const GRADIENT = ["#8b5cf6", "#e879f9"];

function SparkLine({ data, color, w, h, peak }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(peak || 0, 1);
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * w;
    const y = h - (value / max) * (h - 8) - 4;
    return `${x},${y}`;
  });
  return (
    <Svg width={w} height={h}>
      <Path d={`M ${points.join(" L ")}`} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export default function HomeScreen({ onSettingsPress }) {
  const pulse = usePulse();
  if (!pulse) return <SafeAreaView style={{ flex: 1 }} edges={["top"]} />;

  const open = habitsOn(pulse, false);
  const done = habitsOn(pulse, true);
  const score = pointsFor(pulse);
  const chart = weekScores(pulse);
  const avg = weekAverage(pulse);
  const peak = Math.max(...chart, 1);

  const date = new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <LinearGradient colors={GRADIENT} style={styles.logoMark}>
            <Feather name="star" size={14} color="#fff" />
          </LinearGradient>
          <View>
            <Text style={styles.appName}>CLARITY</Text>
            <Text style={styles.dateText}>{date}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={onSettingsPress} style={styles.avatar} activeOpacity={0.8}>
          <Text style={{ fontSize: 28 }}>🐼</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.pulseHeader}>
            <View>
              <Text style={styles.statLabel}>Clarity Pulse</Text>
              <Text style={styles.statValue}>{score}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.statLabel}>7-Day Avg</Text>
              <Text style={styles.avgValue}>{avg} pts</Text>
            </View>
          </View>
          <View style={styles.chart}>
            <SparkLine data={chart.map(() => avg)} color="#fb7185" w={width - 80} h={70} peak={peak} />
            <View style={StyleSheet.absoluteFill}>
              <SparkLine data={chart} color="#22d3ee" w={width - 80} h={70} peak={peak} />
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>✦  TODAYS HABITS</Text>
            <Text style={styles.cardPct}>{done.length}/{pulse.habits.length}</Text>
          </View>
          <View style={styles.progressTrack}>
            <LinearGradient colors={GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.progressFill, { width: `${pulse.habits.length ? (done.length / pulse.habits.length) * 100 : 0}%` }]} />
          </View>
          {open.map((habit) => (
            <TouchableOpacity key={habit.id} onPress={() => toggleHabit(habit.id)} activeOpacity={0.7} style={styles.habitRow}>
              <View style={styles.habitCheck} />
              <Text style={styles.habitEmoji}>{habit.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.habitName}>{habit.label}</Text>
                {!!habit.tip && <Text style={styles.habitTip}>{habit.tip}</Text>}
              </View>
              <Text style={styles.habitPts}>+{habit.points}</Text>
            </TouchableOpacity>
          ))}
          {done.length > 0 && (
            <View style={styles.doneBlock}>
              <Text style={styles.doneLabel}>✓  COMPLETED TODAY</Text>
              {done.map((habit) => (
                <TouchableOpacity key={habit.id} onPress={() => toggleHabit(habit.id)} style={styles.habitRow}>
                  <LinearGradient colors={GRADIENT} style={styles.habitCheckDone}>
                    <Feather name="check" size={12} color="#fff" />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.habitDone}>{habit.label}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10 },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoMark: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  appName: { fontSize: 16, fontWeight: "800", letterSpacing: 2.5, color: "#fff" },
  dateText: { fontSize: 12, marginTop: 1, fontWeight: "500", color: ACCENT },
  avatar: { width: 58, height: 58, borderRadius: 29, borderWidth: 2, borderColor: "#7c5cfc", backgroundColor: "#1e1a3a", alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: 16 },
  card: { borderRadius: 22, padding: 16, marginBottom: 14, backgroundColor: "rgba(18,16,32,0.72)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" },
  pulseHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  statLabel: { fontSize: 13, color: "rgba(255,255,255,0.55)", marginBottom: 4 },
  statValue: { fontSize: 40, fontWeight: "300", color: "#fff", letterSpacing: -1 },
  avgValue: { fontSize: 28, fontWeight: "300", color: "#22d3ee" },
  chart: { height: 70, marginTop: 8 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  cardTitle: { fontSize: 11, letterSpacing: 1.6, color: "rgba(255,255,255,0.7)", fontWeight: "700" },
  cardPct: { fontSize: 14, fontWeight: "600", color: ACCENT },
  progressTrack: { height: 3, borderRadius: 2, overflow: "hidden", backgroundColor: "rgba(255,255,255,0.12)", marginBottom: 6 },
  progressFill: { height: "100%" },
  habitRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  habitCheck: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.35)" },
  habitCheckDone: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  habitEmoji: { fontSize: 20 },
  habitName: { color: "#fff", fontSize: 15, fontWeight: "600" },
  habitTip: { color: "rgba(255,255,255,0.45)", fontSize: 12, marginTop: 3, lineHeight: 16 },
  habitPts: { color: ACCENT, fontSize: 14, fontWeight: "600" },
  habitDone: { color: "rgba(255,255,255,0.45)", fontSize: 15, textDecorationLine: "line-through" },
  doneBlock: { marginTop: 6, paddingTop: 8, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.08)" },
  doneLabel: { color: "rgba(255,255,255,0.45)", fontSize: 11, letterSpacing: 1, marginBottom: 4, marginTop: 6 },
});
