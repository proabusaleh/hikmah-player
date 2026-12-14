import React, { useMemo, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    PanResponder,
    StyleSheet,
    Text,
    TouchableWithoutFeedback,
    View,
} from 'react-native';

import { Colors, Typography } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface GestureLayerProps {
  onSingleTap: () => void;
  onDoubleTapLeft: () => void;
  onDoubleTapRight: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onSwipeProgress?: (direction: 'left' | 'right' | 'up' | 'down', delta: number) => void;
  /** Continuous vertical drag; side tells which half of the screen started it. */
  onVerticalSwipe?: (side: 'left' | 'right', deltaY: number) => void;
  /** Fires when a pan gesture takes over (used to snapshot baseline values). */
  onGestureStart?: () => void;
  onLongPressStart?: () => void;
  onLongPressEnd?: () => void;
  onPinch?: (scale: number) => void;
  children?: React.ReactNode;
}

export const GestureLayer: React.FC<GestureLayerProps> = ({
  onSingleTap,
  onDoubleTapLeft,
  onDoubleTapRight,
  onSwipeUp,
  onSwipeDown,
  onSwipeProgress,
  onVerticalSwipe,
  onGestureStart,
  onLongPressStart,
  onLongPressEnd,
  onPinch,
  children,
}) => {
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressActiveRef = useRef(false);
  const pinchStartDistanceRef = useRef<number | null>(null);

  const [rippleOpacity] = useState(() => new Animated.Value(0));
  const [rippleScale] = useState(() => new Animated.Value(0.5));
  const [rippleSide, setRippleSide] = React.useState<'left' | 'right'>('right');

  const showRipple = (side: 'left' | 'right') => {
    setRippleSide(side);
    rippleOpacity.setValue(0.6);
    rippleScale.setValue(0.5);

    Animated.parallel([
      Animated.timing(rippleOpacity, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(rippleScale, {
        toValue: 1.5,
        damping: 15,
        mass: 0.8,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleTap = (locationX: number) => {
    tapCountRef.current += 1;

    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current);
    }

    tapTimerRef.current = setTimeout(() => {
      if (tapCountRef.current === 1) {
        onSingleTap();
      } else if (tapCountRef.current >= 2) {
        const isLeftSide = locationX < SCREEN_WIDTH / 2;
        if (isLeftSide) {
          onDoubleTapLeft();
          showRipple('left');
        } else {
          onDoubleTapRight();
          showRipple('right');
        }
      }

      tapCountRef.current = 0;
    }, 280);
  };

  const panResponder = useMemo(
    () => {
      // PanResponder handlers execute after render, so ref reads here are safe.
      // eslint-disable-next-line react-hooks/refs
      return PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (event, gestureState) =>
          (event.nativeEvent.touches?.length ?? 0) >= 2 || Math.abs(gestureState.dx) > 18 || Math.abs(gestureState.dy) > 18,
        onPanResponderGrant: () => {
          onGestureStart?.();
          if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
        },
        onPanResponderMove: (event, gestureState) => {
          const touches = event.nativeEvent.touches ?? [];
          if (touches.length >= 2) {
            const dx = touches[0].pageX - touches[1].pageX;
            const dy = touches[0].pageY - touches[1].pageY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (pinchStartDistanceRef.current == null) pinchStartDistanceRef.current = distance;
            if (pinchStartDistanceRef.current > 0) onPinch?.(distance / pinchStartDistanceRef.current);
            return;
          }
          const { dx, dy } = gestureState;

          if (Math.abs(dx) > Math.abs(dy)) {
            if (!onSwipeProgress) return;
            onSwipeProgress(dx > 0 ? 'right' : 'left', dx);
          } else {
            if (onVerticalSwipe) {
              const side = event.nativeEvent.locationX < SCREEN_WIDTH / 2 ? 'left' : 'right';
              onVerticalSwipe(side, dy);
            } else if (onSwipeProgress) {
              onSwipeProgress(dy > 0 ? 'down' : 'up', dy);
            }
          }
        },
        onPanResponderRelease: (_, gestureState) => {
          pinchStartDistanceRef.current = null;
          if (longPressActiveRef.current) { longPressActiveRef.current = false; onLongPressEnd?.(); }
          if (Math.abs(gestureState.dy) > 60) {
            if (gestureState.dy < 0 && onSwipeUp) onSwipeUp();
            if (gestureState.dy > 0 && onSwipeDown) onSwipeDown();
          }
        },
      });
    },
    [onSwipeProgress, onVerticalSwipe, onGestureStart, onSwipeUp, onSwipeDown, onPinch, onLongPressEnd]
  );

  return (
    <View
      style={styles.container}
      {...panResponder.panHandlers}
      onTouchStart={() => {
        if (!onLongPressStart) return;
        if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = setTimeout(() => {
          longPressActiveRef.current = true;
          onLongPressStart();
        }, 450);
      }}
      onTouchEnd={() => {
        if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
        if (longPressActiveRef.current) { longPressActiveRef.current = false; onLongPressEnd?.(); }
      }}
    >
      <TouchableWithoutFeedback onPress={(event) => handleTap(event.nativeEvent.locationX)}>
        <View style={styles.touchArea}>{children}</View>
      </TouchableWithoutFeedback>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.ripple,
          rippleSide === 'left' ? styles.rippleLeft : styles.rippleRight,
          {
            opacity: rippleOpacity,
            transform: [{ scale: rippleScale }],
          },
        ]}
      >
        <Text style={styles.rippleText}>{rippleSide === 'left' ? '◀◀ 10s' : '10s ▶▶'}</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    zIndex: 10,
  },
  touchArea: {
    flex: 1,
  },
  ripple: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '50%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  rippleLeft: {
    left: 0,
    borderTopRightRadius: 180,
    borderBottomRightRadius: 180,
  },
  rippleRight: {
    right: 0,
    borderTopLeftRadius: 180,
    borderBottomLeftRadius: 180,
  },
  rippleText: {
    ...Typography.h4,
    color: Colors.white,
    fontWeight: '800',
  },
});
