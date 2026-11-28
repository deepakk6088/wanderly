import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TabPlaceholder({
  eyebrow,
  title,
  description,
  icon,
}) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.brand}>wanderly.</Text>

        <View style={styles.content}>
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>{icon}</Text>
          </View>

          <Text style={styles.eyebrow}>{eyebrow}</Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>

        <Text style={styles.footer}>
          YOUR NEXT ADVENTURE STARTS HERE
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8F7F3",
  },
  container: {
    flex: 1,
    paddingHorizontal: 25,
    paddingTop: 15,
    paddingBottom: 20,
  },
  brand: {
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -1.5,
    color: "#253D32",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 15,
  },
  iconCircle: {
    height: 105,
    width: 105,
    borderRadius: 55,
    backgroundColor: "#E9EAE1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  icon: {
    fontSize: 45,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    color: "#A18B6C",
    marginBottom: 12,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#253D32",
    textAlign: "center",
    letterSpacing: -1,
  },
  description: {
    fontSize: 14,
    lineHeight: 23,
    color: "#85847B",
    textAlign: "center",
    marginTop: 13,
    maxWidth: 280,
  },
  footer: {
    textAlign: "center",
    fontSize: 9,
    letterSpacing: 2,
    color: "#A5A397",
  },
});
