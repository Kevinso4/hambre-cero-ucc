import { useRef, useState, useEffect } from 'react';
import { Text, View, ActivityIndicator, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuth } from '../context/AuthContext';
import { useNotificaciones } from '../hooks/useNotificaciones';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import HomeScreen from '../screens/HomeScreen';
import DonarScreen from '../screens/DonarScreen';
import RecibirScreen from '../screens/RecibirScreen';
import PerfilScreen from '../screens/PerfilScreen';
import ConfirmacionScreen from '../screens/ConfirmacionScreen';
import NoticiaDetalleScreen from '../screens/NoticiaDetalleScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import CambiarPasswordScreen from '../screens/CambiarPasswordScreen';
import SobreNosotrosScreen from '../screens/SobreNosotrosScreen';
import TerminosScreen from '../screens/TerminosScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import VoluntariadoScreen from '../screens/VoluntariadoScreen';
import AdminScreen from '../screens/AdminScreen';
import AdminNoticiasScreen from '../screens/AdminNoticiasScreen';

import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function SplashAnimada() {
  const escala = useRef(new Animated.Value(1)).current;
  const opacidad = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(escala, { toValue: 1.2, duration: 700, useNativeDriver: true }),
          Animated.timing(opacidad, { toValue: 1, duration: 700, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(escala, { toValue: 1, duration: 700, useNativeDriver: true }),
          Animated.timing(opacidad, { toValue: 0.5, duration: 700, useNativeDriver: true }),
        ]),
      ])
    ).start();
  }, []);

  return (
    <View style={splashStyles.container}>
      <Animated.Text style={[splashStyles.emoji, { transform: [{ scale: escala }], opacity: opacidad }]}>
        🍚
      </Animated.Text>
      <Text style={splashStyles.titulo}>Hambre Cero</Text>
      <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 20 }} />
    </View>
  );
}

const splashStyles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.white },
  emoji: { fontSize: 72 },
  titulo: { fontSize: 22, fontWeight: 'bold', color: colors.text, marginTop: 12 },
});

function AnimatedTabButton({ children, onPress, onLongPress, style }) {
  const escala = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(escala, { toValue: 0.82, useNativeDriver: true, speed: 50, bounciness: 0 }).start();
  };

  const handlePressOut = () => {
    Animated.spring(escala, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 12 }).start();
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      style={[{ flex: 1, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      <Animated.View style={{ transform: [{ scale: escala }], alignItems: 'center', justifyContent: 'center', flex: 1, width: '100%' }}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textLight,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
          paddingBottom: 4,
          height: 60,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarButton: (props) => <AnimatedTabButton {...props} />,
      }}
    >
      <Tab.Screen
        name="Inicio"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="home" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Donar"
        component={DonarScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="heart" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Recibir"
        component={RecibirScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="hand-left" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Perfil"
        component={PerfilScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="person" color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { usuario, cargandoAuth } = useAuth();
  const [onboardingListo, setOnboardingListo] = useState(null);

  useNotificaciones();

  useEffect(() => {
    AsyncStorage.getItem('onboarding_done').then((val) => {
      setOnboardingListo(!!val);
    });
  }, []);

  if (cargandoAuth || onboardingListo === null) {
    return <SplashAnimada />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {usuario ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="Confirmacion" component={ConfirmacionScreen} />
            <Stack.Screen name="NoticiaDetalle" component={NoticiaDetalleScreen} />
            <Stack.Screen name="EditarPerfil" component={EditProfileScreen} />
            <Stack.Screen name="CambiarPassword" component={CambiarPasswordScreen} />
            <Stack.Screen name="SobreNosotros" component={SobreNosotrosScreen} />
            <Stack.Screen name="Terminos" component={TerminosScreen} />
            <Stack.Screen name="Voluntariado" component={VoluntariadoScreen} />
            <Stack.Screen name="Admin" component={AdminScreen} />
            <Stack.Screen name="AdminNoticias" component={AdminNoticiasScreen} />
          </>
        ) : (
          <>
            {!onboardingListo && (
              <Stack.Screen name="Onboarding">
                {() => <OnboardingScreen onComplete={() => setOnboardingListo(true)} />}
              </Stack.Screen>
            )}
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="Terminos" component={TerminosScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
