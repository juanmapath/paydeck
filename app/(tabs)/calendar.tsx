import { View } from '@/components/Themed';
import { ForecastChart } from '@/src/features/calendar/components/ForecastChart';
import { PaymentCalendar } from '@/src/features/calendar/components/PaymentCalendar';
import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';

export default function CalendarScreen() {
  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <ForecastChart />
        <PaymentCalendar />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617', // Match GlobalHeader/Tabs background
  },
  scrollContent: {
    padding: 20,
    paddingTop: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  separator: {
    marginVertical: 30,
    height: 1,
    width: '80%',
  },
});
