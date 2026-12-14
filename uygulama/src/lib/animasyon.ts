import { useRef, useEffect, useState } from 'react';
import { Animated, AccessibilityInfo } from 'react-native';
import { ND } from './tema';

export function useReduceMotion(): boolean {
  const [azalt, setAzalt] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setAzalt);
  }, []);
  return azalt;
}

export function useGirisAnim(delay = 0, skip = false): Animated.WithAnimatedValue<{ opacity: Animated.Value; transform: { translateY: Animated.Value }[] }> {
  const opacity = useRef(new Animated.Value(skip ? 1 : 0)).current;
  const translateY = useRef(new Animated.Value(skip ? 0 : 14)).current;

  useEffect(() => {
    if (skip) return;
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 220, delay, useNativeDriver: ND }),
      Animated.timing(translateY, { toValue: 0, duration: 220, delay, useNativeDriver: ND }),
    ]).start();
  }, [skip, delay]);

  return { opacity, transform: [{ translateY }] };
}

export function useBasmaAnim() {
  const skala = useRef(new Animated.Value(1)).current;
  const basIni = () =>
    Animated.spring(skala, { toValue: 0.97, useNativeDriver: ND, friction: 10 }).start();
  const basSon = () =>
    Animated.spring(skala, { toValue: 1, useNativeDriver: ND, friction: 10 }).start();
  return { skala, basIni, basSon };
}
