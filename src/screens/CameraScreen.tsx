import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
  StatusBar,
  Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import * as ImagePicker from 'expo-image-picker'
import api from '../api'
import { FishSpecies } from '../types'

const HF_API_URL = 'https://api-inference.huggingface.co/models/google/mobilenet_v2_1.0_224'

export default function CameraScreen() {
  const [image, setImage] = useState<string | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [speciesList, setSpeciesList] = useState<FishSpecies[]>([])

  useEffect(() => {
    api.get('/fish/species').then(setSpeciesList).catch(() => {})
  }, [])

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      base64: true,
    })

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri)
      setResult(null)
      analyzeImage(result.assets[0].base64!)
    }
  }

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('권한 필요', '카메라 사용 권한이 필요합니다.')
      return
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      base64: true,
    })

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri)
      setResult(null)
      analyzeImage(result.assets[0].base64!)
    }
  }

  const analyzeImage = async (base64: string) => {
    setAnalyzing(true)
    try {
      const binaryData = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
      const response = await fetch(HF_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: binaryData,
      })
      const predictions = await response.json()

      if (Array.isArray(predictions) && predictions.length > 0) {
        const topResult = predictions[0]
        const matchedFish = matchFishFromPrediction(topResult.label)
        setResult({
          prediction: topResult.label,
          confidence: (topResult.score * 100).toFixed(1),
          matchedFish,
        })
      } else {
        setResult({ error: '분석에 실패했습니다.' })
      }
    } catch {
      setResult({ error: 'AI 서버에 연결할 수 없습니다.' })
    }
    setAnalyzing(false)
  }

  const matchFishFromPrediction = (label: string): FishSpecies | null => {
    const fishKeywords: Record<string, string[]> = {
      '광어': ['flatfish', 'flounder', 'halibut'],
      '우럭': ['rockfish', 'scorpionfish', 'rock_beauty'],
      '참돔': ['sea_bream', 'red_snapper', 'snapper', 'porgy'],
      '농어': ['bass', 'sea_bass', 'striped_bass'],
      '감성돔': ['black_porgy', 'black_sea_bream'],
      '고등어': ['mackerel'],
      '방어': ['yellowtail', 'amberjack'],
    }

    const lowerLabel = label.toLowerCase()
    for (const [korName, keywords] of Object.entries(fishKeywords)) {
      if (keywords.some(kw => lowerLabel.includes(kw))) {
        return speciesList.find(s => s.name === korName) || null
      }
    }
    return null
  }

  const reset = () => {
    setImage(null)
    setResult(null)
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>AI 어종 인식</Text>
        <Text style={styles.subtitle}>물고기 사진을 촬영하거나 업로드하세요</Text>

        {!image ? (
          <View style={styles.uploadArea}>
            <TouchableOpacity style={styles.uploadBtn} onPress={takePhoto}>
              <Ionicons name="camera" size={32} color="#14b8a6" />
              <Text style={styles.uploadBtnText}>사진 촬영</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
              <Ionicons name="image" size={32} color="#14b8a6" />
              <Text style={styles.uploadBtnText}>갤러리에서 선택</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <Image source={{ uri: image }} style={styles.preview} />

            {analyzing && (
              <View style={styles.analyzingBox}>
                <ActivityIndicator color="#14b8a6" size="large" />
                <Text style={styles.analyzingText}>AI가 분석 중입니다...</Text>
              </View>
            )}

            {result && !result.error && (
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>AI 추정 결과</Text>
                <Text style={styles.resultPrediction}>{result.prediction}</Text>
                <Text style={styles.resultConfidence}>신뢰도: {result.confidence}%</Text>

                {result.matchedFish ? (
                  <View style={styles.fishInfo}>
                    <Text style={styles.fishInfoTitle}>매칭된 어종: {result.matchedFish.name}</Text>
                    {result.matchedFish.minLength && (
                      <Text style={styles.fishInfoText}>
                        금지체장: {result.matchedFish.minLength}cm 이하 포획 금지
                      </Text>
                    )}
                    {result.matchedFish.bannedPeriod && (
                      <Text style={styles.fishInfoText}>
                        금어기: {result.matchedFish.bannedPeriod}
                      </Text>
                    )}
                  </View>
                ) : (
                  <Text style={styles.noMatch}>
                    등록된 규제 정보가 없는 어종입니다.
                  </Text>
                )}
              </View>
            )}

            {result?.error && (
              <View style={styles.errorCard}>
                <Ionicons name="warning" size={24} color="#f59e0b" />
                <Text style={styles.errorText}>{result.error}</Text>
              </View>
            )}

            <TouchableOpacity style={styles.retryBtn} onPress={reset}>
              <Text style={styles.retryBtnText}>다시 촬영하기</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  content: { padding: 20, paddingBottom: 120 },
  title: { fontSize: 24, fontWeight: 'bold', color: 'white', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#64748b', marginBottom: 30 },
  uploadArea: { flexDirection: 'row', gap: 16 },
  uploadBtn: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 16,
    paddingVertical: 40,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#334155',
    borderStyle: 'dashed',
  },
  uploadBtnText: { color: '#94a3b8', fontSize: 14 },
  preview: {
    width: '100%',
    height: 250,
    borderRadius: 16,
    marginBottom: 16,
  },
  analyzingBox: { alignItems: 'center', paddingVertical: 30, gap: 12 },
  analyzingText: { color: '#94a3b8', fontSize: 14 },
  resultCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  resultLabel: { color: '#64748b', fontSize: 12, marginBottom: 4 },
  resultPrediction: { color: 'white', fontSize: 18, fontWeight: '600', marginBottom: 4 },
  resultConfidence: { color: '#14b8a6', fontSize: 14, marginBottom: 16 },
  fishInfo: {
    backgroundColor: '#334155',
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  fishInfoTitle: { color: '#14b8a6', fontSize: 15, fontWeight: '600' },
  fishInfoText: { color: '#94a3b8', fontSize: 13 },
  noMatch: { color: '#64748b', fontSize: 13, fontStyle: 'italic' },
  errorCard: {
    backgroundColor: 'rgba(245,158,11,0.1)',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  errorText: { color: '#f59e0b', fontSize: 14, flex: 1 },
  retryBtn: {
    backgroundColor: '#334155',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  retryBtnText: { color: '#94a3b8', fontSize: 14 },
})
