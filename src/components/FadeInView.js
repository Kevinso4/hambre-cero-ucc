import { useRef, useEffect } from 'react';
import { Animated } from 'react-native';

export default function FadeInView({ children, style, duration = 350, slideDistance = 18 }) {
  const opacidad = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(slideDistance)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacidad, { toValue: 1, duration, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[{ flex: 1, opacity: opacidad, transform: [{ translateY }] }, style]}>
      {children}
    </Animated.View>
  );
}
