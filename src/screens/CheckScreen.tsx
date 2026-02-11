import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  ActivityIndicator,
  StatusBar,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import api from '../api'
import { FishSpecies } from '../types'

export default function CheckScreen() {
  const [species, setSpecies] = useState<FishSpecies[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFish, setSelectedFish] = useState<string>('')
  const [fishSize, setFishSize] = useState<string>('')
  const [searchText, setSearchText] = useState('')
  const [result, setResult] = useState<any>(null)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    api.get('/fish/species')
      .then(data => setSpecies(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filteredSpecies = species.filter(s =>
    s.name.includes(searchText)
  )

  const handleCheck = async () => {
    if (!selectedFish || !fishSize) return
    setChecking(true)
    try {
      const data = await api.post('/fish/check', {
        species: selectedFish,
        length: parseFloat(fishSize),
      })
      setResult(data)
    } catch {
      setResult({ error: true })
    }
    setChecking(false)
  }

  const resetForm = () => {
    setSelectedFish('')
    setFishSize('')
    setResult(null)
    setSearchText('')
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>위반 판단</Text>
        <Text style={styles.subtitle}>어종과 크기를 입력하면 위반 여부를 판정합니다</Text>

        {/* 어종 선택 */}
        <Text style={styles.label}>어종 선택</Text>
        {selectedFish ? (
          <View style={styles.selectedFishRow}>
            <Text style={styles.selectedFishText}>{selectedFish}</Text>
            <TouchableOpacity onPress={() => setSelectedFish('')}>
              <Ionicons name="close-circle" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <TextInput
              style={styles.input}
              placeholder="어종 검색..."
              placeholderTextColor="#64748b"
              value={searchText}
              onChangeText={setSearchText}
            />
            {loading ? (
              <ActivityIndicator color="#14b8a6" style={{ marginVertical: 20 }} />
            ) : (
              <View style={styles.fishGrid}>
                {filteredSpecies.slice(0, 20).map(fish => (
                  <TouchableOpacity
                    key={fish.id}
                    style={styles.fishChip}
                    onPress={() => {
                      setSelectedFish(fish.name)
                      setSearchText('')
                    }}
                  >
                    <Text style={styles.fishChipText}>{fish.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}

        {/* 크기 입력 */}
        {selectedFish && (
          <>
            <Text style={styles.label}>크기 (cm)</Text>
            <TextInput
              style={styles.input}
              placeholder="예: 25"
              placeholderTextColor="#64748b"
              value={fishSize}
              onChangeText={setFishSize}
              keyboardType="numeric"
            />
          </>
        )}

        {/* 판정 버튼 */}
        {selectedFish && fishSize && !result && (
          <TouchableOpacity
            style={styles.checkButton}
            onPress={handleCheck}
            disabled={checking}
          >
            {checking ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.checkButtonText}>위반 여부 확인</Text>
            )}
          </TouchableOpacity>
        )}

        {/* 결과 */}
        {result && !result.error && (
          <View style={[styles.resultCard, result.violation ? styles.resultViolation : styles.resultSafe]}>
            <Ionicons
              name={result.violation ? 'alert-circle' : 'checkmark-circle'}
              size={48}
              color={result.violation ? '#ef4444' : '#22c55e'}
            />
            <Text style={[styles.resultTitle, result.violation ? styles.resultTitleDanger : styles.resultTitleSafe]}>
              {result.violation ? '위반' : '적법'}
            </Text>
            <Text style={styles.resultDesc}>
              {result.violation
                ? `${selectedFish} ${fishSize}cm — 위반 사항이 있습니다.`
                : `${selectedFish} ${fishSize}cm — 포획 가능합니다.`}
            </Text>
            {result.reason && (
              <Text style={styles.resultReason}>{result.reason}</Text>
            )}
            <TouchableOpacity style={styles.resetBtn} onPress={resetForm}>
              <Text style={styles.resetBtnText}>다시 확인하기</Text>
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
  label: { fontSize: 14, color: '#94a3b8', marginBottom: 10, fontWeight: '600' },
  input: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: 'white',
    fontSize: 15,
    marginBottom: 16,
  },
  selectedFishRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
  },
  selectedFishText: { color: '#14b8a6', fontSize: 16, fontWeight: '600' },
  fishGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  fishChip: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  fishChipText: { color: '#e2e8f0', fontSize: 13 },
  checkButton: {
    backgroundColor: '#14b8a6',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  checkButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  resultCard: {
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    marginTop: 20,
  },
  resultViolation: { backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)' },
  resultSafe: { backgroundColor: 'rgba(34,197,94,0.1)', borderWidth: 1, borderColor: 'rgba(34,197,94,0.3)' },
  resultTitle: { fontSize: 24, fontWeight: 'bold', marginTop: 12 },
  resultTitleDanger: { color: '#ef4444' },
  resultTitleSafe: { color: '#22c55e' },
  resultDesc: { color: '#94a3b8', fontSize: 14, marginTop: 8, textAlign: 'center' },
  resultReason: { color: '#64748b', fontSize: 13, marginTop: 8, textAlign: 'center' },
  resetBtn: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: '#334155',
    borderRadius: 10,
  },
  resetBtnText: { color: '#94a3b8', fontSize: 14 },
})
