import { useEffect } from 'react';
import { ImageBackground, StyleSheet, View } from 'react-native';

type Props = {
  onFinish: () => void;
};

export default function FlamengoIntro({ onFinish }: Props) {
  useEffect(() => {
    const timeout = setTimeout(onFinish, 2000);

    return () => clearTimeout(timeout);
  }, [onFinish]);

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../assets/images/splash-flamengo.png')}
        style={styles.background}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101014',
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});