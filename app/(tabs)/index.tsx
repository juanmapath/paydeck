import { CommitmentList } from '@/src/features/home/components/CommitmentList';
import { TotalBalance } from '@/src/features/home/components/TotalBalance';
import React from 'react';
import { SafeAreaView, View } from 'react-native';

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      {/* FIXED BALANCE */}
      <View className="px-6 pt-2 pb-2">
        <TotalBalance />
      </View>

      {/* SCROLLABLE LIST */}
      <View className="flex-1 px-6">
        <CommitmentList />
      </View>
    </SafeAreaView>
  );
}
