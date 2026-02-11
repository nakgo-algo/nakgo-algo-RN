import React, { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../contexts/AuthContext'

export default function LoginScreen() {
  const { loginWithKakao, loginDemo } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleKakaoLogin = async () => {
    setIsLoading(true)
    setError(null)
    try {
      await loginWithKakao()
    } catch {
      setError('로그인에 실패했습니다. 다시 시도해주세요.')
    }
    setIsLoading(false)
  }

  return (
    <LinearGradient colors={['#0f766e', '#0e4f5c', '#0f172a']} style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* 상단 여백 + 로고 영역 */}
      <View style={styles.topSection}>
        <Ionicons name="fish" size={48} color="rgba(255,255,255,0.15)" />
      </View>

      {/* 중앙 텍스트 */}
      <View style={styles.middleSection}>
        <Text style={styles.title}>낚고알고에{'\n'}오신 것을 환영합니다</Text>
        <Text style={styles.subtitle}>로그인하고 나만의 낚시 기록을 시작하세요</Text>

        <View style={styles.tags}>
          {['포인트 저장', '조과 기록', '오류 제보', '게시판'].map(label => (
            <View key={label} style={styles.tag}>
              <Text style={styles.tagText}>{label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 하단 버튼 */}
      <View style={styles.bottomSection}>
        <TouchableOpacity
          style={styles.kakaoButton}
          onPress={handleKakaoLogin}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#191600" />
          ) : (
            <>
              <Ionicons name="chatbubble" size={18} color="#191600" />
              <Text style={styles.kakaoText}>카카오로 시작하기</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.guestButton}
          onPress={loginDemo}
          activeOpacity={0.8}
        >
          <Text style={styles.guestText}>비회원으로 둘러보기</Text>
        </TouchableOpacity>

        {error && <Text style={styles.error}>{error}</Text>}

        <Text style={styles.terms}>
          로그인 시 서비스 이용약관 및 개인정보 처리방침에 동의하게 됩니다.
        </Text>
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  middleSection: {
    flex: 2,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '200',
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 40,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.35)',
    marginBottom: 24,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
  },
  bottomSection: {
    paddingHorizontal: 30,
    paddingBottom: 50,
  },
  kakaoButton: {
    backgroundColor: '#FEE500',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  kakaoText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#191600',
  },
  guestButton: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  guestText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
  },
  error: {
    textAlign: 'center',
    color: '#f87171',
    fontSize: 13,
    marginBottom: 12,
  },
  terms: {
    textAlign: 'center',
    fontSize: 10,
    color: 'rgba(255,255,255,0.15)',
    lineHeight: 16,
  },
})
