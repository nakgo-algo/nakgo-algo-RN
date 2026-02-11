import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
  StatusBar,
  RefreshControl,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import api from '../api'
import { useAuth } from '../contexts/AuthContext'
import { Report } from '../types'

const statusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: '검토 대기', color: '#f59e0b' },
  in_progress: { label: '처리 중', color: '#3b82f6' },
  completed: { label: '처리 완료', color: '#22c55e' },
}

const reportTypes = ['잘못된 구역 정보', '잘못된 어종 정보', '잘못된 규제 정보', '기타']

export default function ReportScreen({ navigation }: any) {
  const { user } = useAuth()
  const isGuest = user?.provider !== 'kakao'
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [filter, setFilter] = useState('all')

  // 제보 작성
  const [showCreate, setShowCreate] = useState(false)
  const [reportType, setReportType] = useState('')
  const [reportTitle, setReportTitle] = useState('')
  const [reportLocation, setReportLocation] = useState('')
  const [reportDesc, setReportDesc] = useState('')

  useEffect(() => {
    fetchReports()
  }, [filter])

  const fetchReports = async () => {
    try {
      const url = filter === 'all' ? '/reports' : `/reports?status=${filter}`
      const data = await api.get(url)
      setReports(data)
    } catch {}
    setLoading(false)
    setRefreshing(false)
  }

  const handleCreate = async () => {
    if (!reportType || !reportTitle.trim() || !reportDesc.trim()) {
      Alert.alert('입력 오류', '필수 항목을 모두 입력해주세요.')
      return
    }
    try {
      await api.post('/reports', {
        type: reportType,
        title: reportTitle.trim(),
        location: reportLocation.trim(),
        description: reportDesc.trim(),
      })
      setShowCreate(false)
      setReportType('')
      setReportTitle('')
      setReportLocation('')
      setReportDesc('')
      fetchReports()
    } catch {
      Alert.alert('오류', '제보 등록에 실패했습니다.')
    }
  }

  const renderReport = ({ item }: { item: Report }) => {
    const status = statusLabels[item.status] || statusLabels.pending
    return (
      <View style={styles.reportCard}>
        <View style={styles.reportHeader}>
          <View style={[styles.statusBadge, { backgroundColor: status.color + '20' }]}>
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
          <Text style={styles.reportDate}>{item.createdAt}</Text>
        </View>
        <Text style={styles.reportTitle}>{item.title}</Text>
        <Text style={styles.reportDesc} numberOfLines={2}>{item.description}</Text>
        {item.location && (
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color="#64748b" />
            <Text style={styles.locationText}>{item.location}</Text>
          </View>
        )}
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>오류 제보</Text>
        <TouchableOpacity
          onPress={() => {
            if (isGuest) {
              Alert.alert('로그인 필요', '제보는 로그인 후 이용 가능합니다.')
              return
            }
            setShowCreate(true)
          }}
        >
          <Ionicons name="add-circle-outline" size={24} color="#14b8a6" />
        </TouchableOpacity>
      </View>

      {/* 필터 */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
        <View style={styles.filterRow}>
          {[
            { key: 'all', label: '전체' },
            { key: 'pending', label: '대기' },
            { key: 'in_progress', label: '처리중' },
            { key: 'completed', label: '완료' },
          ].map(f => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
              onPress={() => { setFilter(f.key); setLoading(true) }}
            >
              <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {loading ? (
        <ActivityIndicator color="#14b8a6" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={reports}
          renderItem={renderReport}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchReports() }} tintColor="#14b8a6" />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>제보 내역이 없습니다.</Text>
          }
        />
      )}

      {/* 제보 작성 모달 */}
      <Modal visible={showCreate} animationType="slide">
        <SafeAreaView style={styles.createModal}>
          <View style={styles.createHeader}>
            <TouchableOpacity onPress={() => setShowCreate(false)}>
              <Text style={styles.createCancel}>취소</Text>
            </TouchableOpacity>
            <Text style={styles.createTitle}>오류 제보하기</Text>
            <TouchableOpacity onPress={handleCreate}>
              <Text style={styles.createSubmit}>등록</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.createContent}>
            <Text style={styles.inputLabel}>제보 유형</Text>
            <View style={styles.typeGrid}>
              {reportTypes.map(type => (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeChip, reportType === type && styles.typeChipActive]}
                  onPress={() => setReportType(type)}
                >
                  <Text style={[styles.typeText, reportType === type && styles.typeTextActive]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>제목</Text>
            <TextInput
              style={styles.input}
              placeholder="제목을 입력하세요"
              placeholderTextColor="#64748b"
              value={reportTitle}
              onChangeText={setReportTitle}
            />

            <Text style={styles.inputLabel}>위치 (선택)</Text>
            <TextInput
              style={styles.input}
              placeholder="관련 위치를 입력하세요"
              placeholderTextColor="#64748b"
              value={reportLocation}
              onChangeText={setReportLocation}
            />

            <Text style={styles.inputLabel}>설명</Text>
            <TextInput
              style={[styles.input, styles.inputDesc]}
              placeholder="상세한 내용을 입력하세요"
              placeholderTextColor="#64748b"
              value={reportDesc}
              onChangeText={setReportDesc}
              multiline
              textAlignVertical="top"
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  filterScroll: { maxHeight: 50, paddingLeft: 20 },
  filterRow: { flexDirection: 'row', gap: 8, paddingRight: 20 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#1e293b' },
  filterChipActive: { backgroundColor: '#14b8a6' },
  filterText: { color: '#94a3b8', fontSize: 13 },
  filterTextActive: { color: 'white', fontWeight: '600' },
  list: { padding: 20, paddingBottom: 40 },
  reportCard: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
  },
  reportHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: '600' },
  reportDate: { color: '#475569', fontSize: 11 },
  reportTitle: { color: 'white', fontSize: 15, fontWeight: '600', marginBottom: 6 },
  reportDesc: { color: '#94a3b8', fontSize: 13, lineHeight: 20 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10 },
  locationText: { color: '#64748b', fontSize: 12 },
  empty: { color: '#475569', textAlign: 'center', marginTop: 60, fontSize: 14 },

  // Create Modal
  createModal: { flex: 1, backgroundColor: '#0f172a' },
  createHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  createCancel: { color: '#94a3b8', fontSize: 15 },
  createTitle: { color: 'white', fontSize: 17, fontWeight: '600' },
  createSubmit: { color: '#14b8a6', fontSize: 15, fontWeight: '600' },
  createContent: { padding: 20, gap: 4 },
  inputLabel: { color: '#94a3b8', fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 12 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#1e293b' },
  typeChipActive: { backgroundColor: '#14b8a6' },
  typeText: { color: '#94a3b8', fontSize: 13 },
  typeTextActive: { color: 'white', fontWeight: '600' },
  input: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: 'white',
    fontSize: 14,
  },
  inputDesc: { height: 120, textAlignVertical: 'top' },
})
