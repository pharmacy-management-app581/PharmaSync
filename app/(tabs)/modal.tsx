import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function ModalScreen() {
const router = useRouter();

return (
<View style={styles.container}>
<Text style={styles.title}>PharmaNow Info</Text>
<View style={styles.separator} />

<Text style={styles.description}>
</Text>

<TouchableOpacity 
style={styles.closeButton} 
onPress={() => router.back()}
>
<Text style={styles.closeButtonText}>إغلاق</Text>
</TouchableOpacity>

<StatusBar style={Platform.OS === 'ios' ? 'light' : 'auto'} />
</View>
);
}

const styles = StyleSheet.create({
container: {
flex: 1,
alignItems: 'center',
justifyContent: 'center',
padding: 20,
backgroundColor: '#fff',
},
title: {
fontSize: 22,
fontWeight: 'bold',
color: '#4CAF50',
},
separator: {
marginVertical: 20,
height: 1,
width: '80%',
backgroundColor: '#eee',
},
description: {
fontSize: 16,
textAlign: 'center',
color: '#666',
marginBottom: 30,
lineHeight: 24,
},
closeButton: {
backgroundColor: '#4CAF50',
paddingVertical: 12,
paddingHorizontal: 30,
borderRadius: 10,
},
closeButtonText: {
color: '#fff',
fontSize: 16,
fontWeight: 'bold',
},
});
