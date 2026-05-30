import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export const unstable_settings = {
initialRouteName: '(tabs)',
};

export default function RootLayout() {
return (
<>
<StatusBar style="dark" />

<Stack
screenOptions={{
headerShown: false, 
contentStyle: { backgroundColor: '#fff' }, 
}}
>
<Stack.Screen name="SplashScreen" options={{ headerShown: false }} />
<Stack.Screen name="LoginScreen" options={{ headerShown: false }} />
<Stack.Screen name="RegisterScreen" options={{ headerShown: false }} />

<Stack.Screen 
name="modal" 
options={{ 
presentation: 'modal',
headerShown: true,
title: 'معلومات الحساب' 
}} 
/>
</Stack>
</>
);
}