import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  StatusBar,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import api from '../api'

interface RegulationData {
  region: string
  prohibited: { name: string; bannedPeriod: string }[]
  minSize: { name: string; minLength: number }[]
}

export default function RegulationsScreen({ navigation }: any) {
  const [regulations, setRegulations] = useState<RegulationData[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'banned' | 'size'>('banned')

  useEffect(() => {
    api.get('/regulations')
      .then(data => {
        const transformed = Object.entries(data).map(([region, species]: [string, any]) => ({
          region,
          prohibited: species
            .filter((s: any) => s.bannedPeriod)
            .map((s: any) => ({ name: s.name, bannedPeriod: s.bannedPeriod })),
          minSize: species
            .filter((s: any) => s.minLength > 0)
            .map((s: any) => ({ name: s.name, minLength: s.minLength })),
        }))
        setRegulations(transformed)
        if (transformed.length > 0) setSelectedRegion(transformed[0].region)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const currentRegulation = regulations.find(r => r.region === selectedRegion)

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>규제 정보</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <ActivityIndicator color="#14b8a6" style={{ marginTop: 40 }} />
      ) : (
        <>
          {/* 지역 선택 */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.regionScroll}>
            <View style={styles.regionRow}>
              {regulations.map(r => (
                <TouchableOpacity
                  key={r.region}
                  style={[styles.regionChip, selectedRegion === r.region && styles.regionChipActive]}
                  onPress={() => setSelectedRegion(r.region)}
                >
                  <Text style={[styles.regionText, selectedRegion === r.region && styles.regionTextActive]}>
                    {r.region}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* 탭 */}
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'banned' && styles.tabActive]}
              onPress={() => setActiveTab('banned')}
            >
              <Text style={[styles.tabText, activeTab === 'banned' && styles.tabTextActive]}>
                금어기
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'size' && styles.tabActive]}
              onPress={() => setActiveTab('size')}
            >
              <Text style={[styles.tabText, activeTab === 'size' && styles.tabTextActive]}>
                금지체장
              </Text>
            </TouchableOpacity>
          </View>

          {/* 데이터 */}
          <ScrollView contentContainerStyle={styles.dataContent}>
            {activeTab === 'banned' ? (
              currentRegulation?.prohibited.length ? (
                currentRegulation.prohibited.map((fish, idx) => (
                  <View key={idx} style={styles.dataRow}>
                    <Text style={styles.fishName}>{fish.name}</Text>
                    <Text style={styles.fishValue}>{fish.bannedPeriod}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.empty}>금어기 정보가 없습니다.</Text>
              )
            ) : (
              currentRegulation?.minSize.length ? (
                currentRegulation.minSize.map((fish, idx) => (
                  <View key={idx} style={styles.dataRow}>
                    <Text style={styles.fishName}>{fish.name}</Text>
                    <Text style={styles.fishValue}>{fish.minLength}cm 이하 금지</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.empty}>금지체장 정보가 없습니다.</Text>
              )
            )}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: '600' },
  regionScroll: { maxHeight: 50, paddingLeft: 20 },
  regionRow: { flexDirection: 'row', gap: 8, paddingRight: 20 },
  regionChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1e293b',
  },
  regionChipActive: { backgroundColor: '#14b8a6' },
  regionText: { color: '#94a3b8', fontSize: 13 },
  regionTextActive: { color: 'white', fontWeight: '600' },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: '#1e293b',
    borderRadius: 10,
    padding: 3,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#334155' },
  tabText: { color: '#64748b', fontSize: 14 },
  tabTextActive: { color: 'white', fontWeight: '600' },
  dataContent: { padding: 20, paddingBottom: 40 },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 8,
  },
  fishName: { color: 'white', fontSize: 14, fontWeight: '500' },
  fishValue: { color: '#14b8a6', fontSize: 13 },
  empty: { color: '#475569', textAlign: 'center', marginTop: 40, fontSize: 14 },
})
