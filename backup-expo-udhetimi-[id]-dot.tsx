
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useLocalSearchParams, Link } from "expo-router";
import { udhetimet } from "../../lib/udhetimet";

export default function DetajetUdhetimit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const udhetim = udhetimet.find((u) => u.id === id);

  if (!udhetim) {
    return (
      <View style={styles.container}>
        <Text>Udhëtimi nuk u gjet.</Text>
        <Link href="/">Kthehu te udhëtimet</Link>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {udhetim.nisja} - {udhetim.destinacioni}
      </Text>
      <Text>Data: {udhetim.data}</Text>
      <Text>Çmimi: {udhetim.cmimi}</Text>
      <Text>Vendtakimi: {udhetim.vendtakimi}</Text>
      <Text>Vende të lira: {udhetim.vendeTeLira}</Text>
      <Link href="/">Kthehu te udhëtimet</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 16,
    backgroundColor: "#ffffff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
});

