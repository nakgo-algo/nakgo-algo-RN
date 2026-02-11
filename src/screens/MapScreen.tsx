import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native'
import MapView, { Marker, Polygon, PROVIDER_DEFAULT } from 'react-native-maps'
import { Ionicons } from '@expo/vector-icons'
import { SafeAreaView } from 'react-native-safe-area-context'
import api from '../api'
import { useAuth } from '../contexts/AuthContext'
import { FishingPoint, FishingZone } from '../types'

export default function MapScreen({ navigation }: any) {
  const { user } = useAuth()
  const mapRef = useRef<MapView>(null)
  const [points, setPoints] = useState<FishingPoint[]>([])
  const [zones, setZones] = useState<FishingZone[]>([])
  const [loading, setLoading] = useState(true)

  // 포인트 저장 모드
  const [selectMode, setSelectMode] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [pointName, setPointName] = useState('')
  const [pointMemo, setPointMemo] = useState('')

  // 사이드 메뉴
  const [showMenu, setShowMenu] = useState(false)

  const isGuest = user?.provider !== 'kakao'

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // zones
      try {
        const zoneData = await api.get('/zones')
        const transformed = zoneData.map((z: any) => ({
          ...z,
          coordinates: z.geometry === 'multipolygon'
            ? z.coordinates.map((poly: number[][]) =>
                poly.map((c: number[]) => ({ lat: c[0], lng: c[1] }))
              )
            : z.coordinates.map((c: number[]) => ({ lat: c[0], lng: c[1] })),
        }))
        setZones(transformed)
      } catch {}

      // points
      if (!isGuest) {
        try {
          const token = await api.getToken()
          if (token) {
            const pts = await api.get('/points')
            setPoints(pts)
          }
        } catch {}
      }
    } finally {
      setLoading(false)
    }
  }

  const handleMapPress = (e: any) => {
    if (!selectMode) return
    const { latitude, longitude } = e.nativeEvent.coordinate
    setSelectedLocation({ lat: latitude, lng: longitude })
  }

  const handleSavePoint = async () => {
    if (!pointName.trim() || !selectedLocation) return
    try {
      const newPoint = await api.post('/points', {
        name: pointName.trim(),
        memo: pointMemo.trim(),
        lat: selectedLocation.lat,
        lng: selectedLocation.lng,
      })
      setPoints(prev => [...prev, newPoint])
      setShowSaveModal(false)
      setSelectMode(false)
      setSelectedLocation(null)
      setPointName('')
      setPointMemo('')
    } catch {
      Alert.alert('오류', '포인트 저장에 실패했습니다.')
    }
  }

  const handleDeletePoint = async (id: number) => {
    Alert.alert('삭제', '이 포인트를 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/points/${id}`)
            setPoints(prev => prev.filter(p => p.id !== id))
          } catch {}
        },
      },
    ])
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={{
          latitude: 36.5,
          longitude: 127.5,
          latitudeDelta: 5,
          longitudeDelta: 5,
        }}
        onPress={handleMapPress}
      >
        {/* 금지/제한 구역 폴리곤 */}
        {zones.map(zone => {
          const coords = zone.geometry === 'multipolygon'
            ? (zone.coordinates as { lat: number; lng: number }[][])
            : [zone.coordinates as { lat: number; lng: number }[]]

          return coords.map((poly, idx) => (
            <Polygon
              key={`${zone.id}-${idx}`}
              coordinates={poly.map(c => ({ latitude: c.lat, longitude: c.lng }))}
              fillColor={zone.type === 'prohibited' ? 'rgba(239,68,68,0.25)' : 'rgba(251,191,36,0.25)'}
              strokeColor={zone.type === 'prohibited' ? '#ef4444' : '#f59e0b'}
              strokeWidth={1.5}
            />
          ))
        })}

        {/* 저장된 포인트 마커 */}
        {points.map(point => (
          <Marker
            key={point.id}
            coordinate={{ latitude: point.lat, longitude: point.lng }}
            title={point.name}
            description={point.memo}
            pinColor="#3b82f6"
            onCalloutPress={() => handleDeletePoint(point.id)}
          />
        ))}

        {/* 선택 중인 위치 마커 */}
        {selectMode && selectedLocation && (
          <Marker
            coordinate={{ latitude: selectedLocation.lat, longitude: selectedLocation.lng }}
            pinColor="#14b8a6"
          />
        )}
      </MapView>

      {/* 상단 메뉴 버튼 */}
      <SafeAreaView style={styles.topBar}>
        <TouchableOpacity style={styles.menuBtn} onPress={() => setShowMenu(true)}>
          <Ionicons name="menu" size={24} color="white" />
        </TouchableOpacity>
      </SafeAreaView>

      {/* 포인트 저장 모드 UI */}
      {selectMode && (
        <View style={styles.selectModeBar}>
          <Text style={styles.selectModeText}>지도를 탭하여 위치를 선택하세요</Text>
          <View style={styles.selectModeButtons}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => { setSelectMode(false); setSelectedLocation(null) }}
            >
              <Text style={styles.cancelBtnText}>취소</Text>
            </TouchableOpacity>
            {selectedLocation && (
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={() => setShowSaveModal(true)}
              >
                <Text style={styles.saveBtnText}>저장</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* 포인트 저장 FAB */}
      {!selectMode && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            if (isGuest) {
              Alert.alert('로그인 필요', '포인트 저장은 로그인 후 이용 가능합니다.')
              return
            }
            setSelectMode(true)
          }}
        >
          <Ionicons name="add" size={28} color="white" />
        </TouchableOpacity>
      )}

      {/* 사이드 메뉴 */}
      <Modal visible={showMenu} animationType="slide" transparent>
        <View style={styles.menuOverlay}>
          <View style={styles.menuPanel}>
            <TouchableOpacity style={styles.menuClose} onPress={() => setShowMenu(false)}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.menuTitle}>메뉴</Text>

            {[
              { icon: 'document-text' as const, label: '규제 정보', screen: 'Regulations' },
              { icon: 'cash' as const, label: '벌금 안내', screen: 'Fines' },
              { icon: 'warning' as const, label: '오류 제보', screen: 'Report' },
            ].map(item => (
              <TouchableOpacity
                key={item.screen}
                style={styles.menuItem}
                onPress={() => {
                  setShowMenu(false)
                  navigation.navigate(item.screen)
                }}
              >
                <Ionicons name={item.icon} size={20} color="#94a3b8" />
                <Text style={styles.menuItemText}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={18} color="#475569" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* 포인트 저장 모달 */}
      <Modal visible={showSaveModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>포인트 저장</Text>
            <TextInput
              style={styles.input}
              placeholder="포인트 이름"
              placeholderTextColor="#64748b"
              value={pointName}
              onChangeText={setPointName}
            />
            <TextInput
              style={[styles.input, styles.inputMemo]}
              placeholder="메모 (선택)"
              placeholderTextColor="#64748b"
              value={pointMemo}
              onChangeText={setPointMemo}
              multiline
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setShowSaveModal(false)}
              >
                <Text style={styles.modalCancelText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSave} onPress={handleSavePoint}>
                <Text style={styles.modalSaveText}>저장</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  map: { flex: 1 },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0 },
  menuBtn: {
    marginLeft: 16,
    marginTop: 8,
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(15,23,42,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectModeBar: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(15,23,42,0.95)',
    borderRadius: 16,
    padding: 16,
  },
  selectModeText: { color: 'white', fontSize: 14, marginBottom: 12, textAlign: 'center' },
  selectModeButtons: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  cancelBtn: { paddingHorizontal: 24, paddingVertical: 10, backgroundColor: '#334155', borderRadius: 10 },
  cancelBtnText: { color: '#94a3b8', fontSize: 14 },
  saveBtn: { paddingHorizontal: 24, paddingVertical: 10, backgroundColor: '#14b8a6', borderRadius: 10 },
  saveBtnText: { color: 'white', fontSize: 14, fontWeight: '600' },
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#14b8a6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  menuOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  menuPanel: {
    width: '75%',
    height: '100%',
    backgroundColor: '#0f172a',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  menuClose: { alignSelf: 'flex-end', padding: 8 },
  menuTitle: { color: 'white', fontSize: 22, fontWeight: 'bold', marginBottom: 30 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    gap: 14,
  },
  menuItemText: { flex: 1, color: 'white', fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', paddingHorizontal: 30 },
  modalContent: { backgroundColor: '#1e293b', borderRadius: 16, padding: 24 },
  modalTitle: { color: 'white', fontSize: 18, fontWeight: '600', marginBottom: 20 },
  input: {
    backgroundColor: '#334155',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: 'white',
    fontSize: 14,
    marginBottom: 12,
  },
  inputMemo: { height: 80, textAlignVertical: 'top' },
  modalButtons: { flexDirection: 'row', gap: 10, marginTop: 8 },
  modalCancel: { flex: 1, paddingVertical: 12, backgroundColor: '#334155', borderRadius: 10, alignItems: 'center' },
  modalCancelText: { color: '#94a3b8', fontSize: 14 },
  modalSave: { flex: 1, paddingVertical: 12, backgroundColor: '#14b8a6', borderRadius: 10, alignItems: 'center' },
  modalSaveText: { color: 'white', fontSize: 14, fontWeight: '600' },
})
