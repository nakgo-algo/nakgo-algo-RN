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
import { FineInfo } from '../types'

export default function FinesScreen({ navigation }: any) {
  const [fines, setFines] = useState<FineInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<number | null>(null)

  useEffect(() => {
    api.get('/fines')
      .then(setFines)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>벌금 안내</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <ActivityIndicator color="#14b8a6" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.subtitle}>낚시 관련 법규 위반 시 과태료 정보</Text>

          {fines.map(fine => (
            <TouchableOpacity
              key={fine.id}
              style={styles.fineCard}
              onPress={() => setExpandedId(expandedId === fine.id ? null : fine.id)}
              activeOpacity={0.7}
            >
              <View style={styles.fineHeader}>
                <View style={styles.fineHeaderLeft}>
                  <Ionicons name="cash" size={18} color="#f59e0b" />
                  <Text style={styles.fineViolation}>{fine.violation}</Text>
                </View>
                <Text style={styles.fineAmount}>{fine.fine}</Text>
              </View>

              {expandedId === fine.id && (
                <View style={styles.fineDetail}>
                  <View style={styles.fineDetailRow}>
                    <Text style={styles.fineDetailLabel}>근거 법률</Text>
                    <Text style={styles.fineDetailValue}>{fine.law}</Text>
                  </View>
                  {fine.description && (
                    <View style={styles.fineDetailRow}>
                      <Text style={styles.fineDetailLabel}>설명</Text>
                      <Text style={styles.fineDetailValue}>{fine.description}</Text>
                    </View>
                  )}
                </View>
              )}

              <View style={styles.expandIcon}>
                <Ionicons
                  name={expandedId === fine.id ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color="#475569"
                />
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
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
  content: { padding: 20, paddingBottom: 40 },
  subtitle: { color: '#64748b', fontSize: 14, marginBottom: 20 },
  fineCard: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
  },
  fineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fineHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  fineViolation: { color: 'white', fontSize: 14, fontWeight: '500', flex: 1 },
  fineAmount: { color: '#ef4444', fontSize: 14, fontWeight: '600' },
  fineDetail: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    gap: 10,
  },
  fineDetailRow: { gap: 4 },
  fineDetailLabel: { color: '#64748b', fontSize: 12 },
  fineDetailValue: { color: '#94a3b8', fontSize: 13, lineHeight: 20 },
  expandIcon: { alignItems: 'center', marginTop: 8 },
})
