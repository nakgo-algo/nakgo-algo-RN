import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Modal,
  Alert,
  StatusBar,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../contexts/AuthContext'
import api from '../api'

export default function ProfileScreen({ navigation }: any) {
  const { user, logout, updateProfile } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [nickname, setNickname] = useState(user?.nickname || '')
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [pointCount, setPointCount] = useState(0)
  const [reportCount, setReportCount] = useState(0)

  const isGuest = user?.provider !== 'kakao'

  useEffect(() => {
    if (!isGuest) {
      api.getToken().then(token => {
        if (token) {
          api.get('/points').then(data => setPointCount(data.length)).catch(() => {})
          api.get('/reports').then(data => setReportCount(data.length)).catch(() => {})
        }
      })
    }
  }, [isGuest])

  const handleSaveNickname = () => {
    if (nickname.trim()) {
      updateProfile({ nickname: nickname.trim() })
      setIsEditing(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    setShowLogoutConfirm(false)
  }

  const menuItems = [
    { icon: 'location' as const, label: '나의 포인트', desc: '저장한 낚시 장소', count: pointCount },
    { icon: 'document-text' as const, label: '조과 기록', desc: '잡은 물고기 기록', count: 0 },
    { icon: 'warning' as const, label: '오류 제보 내역', desc: '내가 신고한 오류', count: reportCount },
    { icon: 'newspaper' as const, label: '내가 쓴 글', desc: '게시판 활동 내역', count: 0 },
  ]

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>내 프로필</Text>

        {/* 프로필 카드 */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={28} color="#475569" />
          </View>
          <View style={styles.profileInfo}>
            {isEditing ? (
              <View style={styles.editRow}>
                <TextInput
                  style={styles.editInput}
                  value={nickname}
                  onChangeText={setNickname}
                  autoFocus
                />
                <TouchableOpacity style={styles.editSaveBtn} onPress={handleSaveNickname}>
                  <Text style={styles.editSaveBtnText}>저장</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.nameRow}>
                <Text style={styles.userName}>{user?.nickname}</Text>
                <TouchableOpacity onPress={() => setIsEditing(true)}>
                  <Ionicons name="pencil" size={16} color="#64748b" />
                </TouchableOpacity>
              </View>
            )}
            <Text style={styles.userProvider}>
              {user?.provider === 'kakao' ? '카카오 로그인' : 'Guest'}
            </Text>
          </View>
        </View>

        {/* 메뉴 */}
        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.menuItem, index < menuItems.length - 1 && styles.menuItemBorder]}
              onPress={() => {
                if (isGuest) {
                  Alert.alert('로그인 필요', '로그인 후 이용 가능합니다.')
                }
              }}
            >
              <Ionicons name={item.icon} size={20} color="#94a3b8" />
              <View style={styles.menuItemContent}>
                <Text style={styles.menuItemLabel}>{item.label}</Text>
                <Text style={styles.menuItemDesc}>{item.desc}</Text>
              </View>
              {item.count > 0 && (
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{item.count}</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={18} color="#475569" />
            </TouchableOpacity>
          ))}
        </View>

        {/* 설정 */}
        <Text style={styles.sectionLabel}>설정</Text>
        <View style={styles.settingsSection}>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => setShowLogoutConfirm(true)}
          >
            <Ionicons name="log-out" size={20} color="#ef4444" />
            <Text style={styles.logoutText}>로그아웃</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* 로그아웃 확인 모달 */}
      <Modal visible={showLogoutConfirm} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>로그아웃</Text>
            <Text style={styles.modalDesc}>정말 로그아웃 하시겠습니까?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setShowLogoutConfirm(false)}
              >
                <Text style={styles.modalCancelText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalLogout} onPress={handleLogout}>
                <Text style={styles.modalLogoutText}>로그아웃</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  content: { padding: 20, paddingBottom: 120 },
  title: { fontSize: 24, fontWeight: 'bold', color: 'white', marginBottom: 20 },
  profileCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  userName: { color: 'white', fontSize: 18, fontWeight: '600' },
  userProvider: { color: '#64748b', fontSize: 13, marginTop: 4 },
  editRow: { flexDirection: 'row', gap: 8 },
  editInput: {
    flex: 1,
    backgroundColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: 'white',
    fontSize: 15,
  },
  editSaveBtn: { backgroundColor: '#14b8a6', borderRadius: 8, paddingHorizontal: 14, justifyContent: 'center' },
  editSaveBtnText: { color: 'white', fontSize: 13, fontWeight: '600' },
  menuSection: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    marginBottom: 24,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 14,
  },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: '#334155' },
  menuItemContent: { flex: 1 },
  menuItemLabel: { color: 'white', fontSize: 14, fontWeight: '500' },
  menuItemDesc: { color: '#64748b', fontSize: 12, marginTop: 2 },
  countBadge: {
    backgroundColor: 'rgba(20,184,166,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countBadgeText: { color: '#14b8a6', fontSize: 12 },
  sectionLabel: { color: '#64748b', fontSize: 12, marginBottom: 8, marginLeft: 4 },
  settingsSection: { backgroundColor: '#1e293b', borderRadius: 16, overflow: 'hidden' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 14,
  },
  logoutText: { color: '#ef4444', fontSize: 14 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  modalContent: { backgroundColor: '#1e293b', borderRadius: 16, padding: 24 },
  modalTitle: { color: 'white', fontSize: 18, fontWeight: '600', marginBottom: 8 },
  modalDesc: { color: '#94a3b8', fontSize: 14, marginBottom: 24 },
  modalButtons: { flexDirection: 'row', gap: 10 },
  modalCancel: { flex: 1, paddingVertical: 12, backgroundColor: '#334155', borderRadius: 10, alignItems: 'center' },
  modalCancelText: { color: '#94a3b8', fontSize: 14 },
  modalLogout: { flex: 1, paddingVertical: 12, backgroundColor: '#ef4444', borderRadius: 10, alignItems: 'center' },
  modalLogoutText: { color: 'white', fontSize: 14, fontWeight: '600' },
})
