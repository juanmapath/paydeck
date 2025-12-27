import { Ionicons } from '@expo/vector-icons';
import Entypo from '@expo/vector-icons/Entypo';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import React from 'react';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { GlobalHeader } from '@/src/components/GlobalHeader';

// You can explore the built-in icon families and icons on the web at https://icons.expo.fyi/
function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
}) {
  return <FontAwesome size={28} style={{ marginBottom: -4 }} {...props} />;
}

function TabBarIconEntypo(props: {
  name: React.ComponentProps<typeof Entypo>['name'];
  color: string;
}) {
  return <Entypo size={28} style={{ marginBottom: -4 }} {...props} />;
}

function TabBarIconIonicons(props: {
  name: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
}) {
  return <Ionicons size={28} style={{ marginBottom: -4 }} {...props} />;
}

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: true,
        headerStyle: { backgroundColor: '#020617', borderBottomWidth: 0 },
        headerTitle: () => <GlobalHeader />,
        headerTitleAlign: 'left',
        tabBarStyle: { backgroundColor: '#020617', borderTopWidth: 1, borderTopColor: '#1e293b' },
        tabBarShowLabel: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Pagos',

          tabBarIcon: ({ color }) => <TabBarIconEntypo name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Calendario',
          tabBarIcon: ({ color }) => <TabBarIcon name="calendar-o" color={color} />,
        }}
      />
      <Tabs.Screen
        name="calculadora"
        options={{
          title: 'Calculadora',
          tabBarIcon: ({ color }) => <TabBarIconEntypo name="calculator" color={color} />,
        }}
      />
      <Tabs.Screen
        name="descubre"
        options={{
          title: 'Descubre',
          tabBarIcon: ({ color }) => <TabBarIconIonicons name="sparkles-sharp" color={color} />,
        }}
      />
    </Tabs>
  );
}
