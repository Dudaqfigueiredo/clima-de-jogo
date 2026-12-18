import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { Colors } from '../../constants/theme';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.textSecondary,
      tabBarStyle: { backgroundColor: Colors.background, borderTopColor: Colors.border },
      tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
    }}>
      <Tabs.Screen name="index" options={{
        title: 'Início',
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={typeof color === 'string' ? color : Colors.textSecondary} />
        ),
      }} />
      <Tabs.Screen name="bolao" options={{
        title: 'Bolão',
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons name={focused ? 'trophy' : 'trophy-outline'} size={size} color={typeof color === 'string' ? color : Colors.textSecondary} />
        ),
      }} />
    </Tabs>
  );
}
