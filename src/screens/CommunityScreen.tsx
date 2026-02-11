import React, { useState, useEffect, useCallback } from 'react'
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
import { Post, Comment } from '../types'

export default function CommunityScreen() {
  const { user } = useAuth()
  const isGuest = user?.provider !== 'kakao'
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')

  // 글쓰기
  const [showWrite, setShowWrite] = useState(false)
  const [writeTitle, setWriteTitle] = useState('')
  const [writeContent, setWriteContent] = useState('')

  // 글 상세
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [postDetail, setPostDetail] = useState<any>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [commentText, setCommentText] = useState('')
  const [detailLoading, setDetailLoading] = useState(false)

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async (query?: string) => {
    try {
      const url = query ? `/posts?search=${encodeURIComponent(query)}` : '/posts'
      const data = await api.get(url)
      setPosts(data)
    } catch {}
    setLoading(false)
    setRefreshing(false)
  }

  const onRefresh = () => {
    setRefreshing(true)
    fetchPosts(search)
  }

  const handleSearch = () => {
    setLoading(true)
    fetchPosts(search)
  }

  const handleWrite = async () => {
    if (!writeTitle.trim() || !writeContent.trim()) return
    try {
      await api.post('/posts', {
        title: writeTitle.trim(),
        content: writeContent.trim(),
      })
      setShowWrite(false)
      setWriteTitle('')
      setWriteContent('')
      fetchPosts()
    } catch {
      Alert.alert('오류', '글 작성에 실패했습니다.')
    }
  }

  const openPostDetail = async (post: Post) => {
    setSelectedPost(post)
    setDetailLoading(true)
    try {
      const data = await api.get(`/posts/${post.id}`)
      setPostDetail(data)
      setComments(data.comments || [])
    } catch {}
    setDetailLoading(false)
  }

  const handleComment = async () => {
    if (!commentText.trim() || !selectedPost) return
    try {
      await api.post(`/posts/${selectedPost.id}/comments`, {
        content: commentText.trim(),
      })
      setCommentText('')
      // 댓글 목록 새로고침
      const data = await api.get(`/posts/${selectedPost.id}`)
      setComments(data.comments || [])
    } catch {}
  }

  const renderPost = ({ item }: { item: Post }) => (
    <TouchableOpacity style={styles.postCard} onPress={() => openPostDetail(item)}>
      <Text style={styles.postTitle}>{item.title}</Text>
      <Text style={styles.postContent} numberOfLines={2}>{item.content}</Text>
      <View style={styles.postMeta}>
        <Text style={styles.postAuthor}>{item.author}</Text>
        <Text style={styles.postDate}>{item.createdAt}</Text>
        <View style={styles.commentBadge}>
          <Ionicons name="chatbubble-outline" size={12} color="#64748b" />
          <Text style={styles.commentCount}>{item.commentCount}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.title}>게시판</Text>
        <TouchableOpacity
          style={styles.writeBtn}
          onPress={() => {
            if (isGuest) {
              Alert.alert('로그인 필요', '글 작성은 로그인 후 이용 가능합니다.')
              return
            }
            setShowWrite(true)
          }}
        >
          <Ionicons name="create-outline" size={22} color="#14b8a6" />
        </TouchableOpacity>
      </View>

      {/* 검색 */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="검색..."
          placeholderTextColor="#64748b"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
      </View>

      {/* 목록 */}
      {loading ? (
        <ActivityIndicator color="#14b8a6" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={posts}
          renderItem={renderPost}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#14b8a6" />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>게시글이 없습니다.</Text>
          }
        />
      )}

      {/* 글쓰기 모달 */}
      <Modal visible={showWrite} animationType="slide">
        <SafeAreaView style={styles.writeModal}>
          <View style={styles.writeHeader}>
            <TouchableOpacity onPress={() => setShowWrite(false)}>
              <Text style={styles.writeCancel}>취소</Text>
            </TouchableOpacity>
            <Text style={styles.writeModalTitle}>새 글 작성</Text>
            <TouchableOpacity onPress={handleWrite}>
              <Text style={styles.writeSubmit}>등록</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={styles.writeTitleInput}
            placeholder="제목"
            placeholderTextColor="#64748b"
            value={writeTitle}
            onChangeText={setWriteTitle}
          />
          <TextInput
            style={styles.writeContentInput}
            placeholder="내용을 입력하세요..."
            placeholderTextColor="#64748b"
            value={writeContent}
            onChangeText={setWriteContent}
            multiline
            textAlignVertical="top"
          />
        </SafeAreaView>
      </Modal>

      {/* 글 상세 모달 */}
      <Modal visible={!!selectedPost} animationType="slide">
        <SafeAreaView style={styles.detailModal}>
          <View style={styles.detailHeader}>
            <TouchableOpacity onPress={() => { setSelectedPost(null); setPostDetail(null) }}>
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.detailHeaderTitle}>게시글</Text>
            <View style={{ width: 24 }} />
          </View>

          {detailLoading ? (
            <ActivityIndicator color="#14b8a6" style={{ marginTop: 40 }} />
          ) : postDetail && (
            <FlatList
              ListHeaderComponent={
                <View style={styles.detailContent}>
                  <Text style={styles.detailTitle}>{postDetail.title}</Text>
                  <View style={styles.detailMeta}>
                    <Text style={styles.detailAuthor}>{postDetail.author}</Text>
                    <Text style={styles.detailDate}>{postDetail.createdAt}</Text>
                  </View>
                  <Text style={styles.detailBody}>{postDetail.content}</Text>
                  <View style={styles.commentDivider}>
                    <Text style={styles.commentSectionTitle}>
                      댓글 {comments.length}
                    </Text>
                  </View>
                </View>
              }
              data={comments}
              keyExtractor={item => String(item.id)}
              renderItem={({ item }) => (
                <View style={styles.commentItem}>
                  <Text style={styles.commentAuthor}>{item.author}</Text>
                  <Text style={styles.commentBody}>{item.content}</Text>
                  <Text style={styles.commentDate}>{item.createdAt}</Text>
                </View>
              )}
              contentContainerStyle={{ paddingBottom: 80 }}
            />
          )}

          {/* 댓글 입력 */}
          {!isGuest && selectedPost && (
            <View style={styles.commentInputRow}>
              <TextInput
                style={styles.commentInput}
                placeholder="댓글을 입력하세요..."
                placeholderTextColor="#64748b"
                value={commentText}
                onChangeText={setCommentText}
              />
              <TouchableOpacity onPress={handleComment}>
                <Ionicons name="send" size={22} color="#14b8a6" />
              </TouchableOpacity>
            </View>
          )}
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
    paddingVertical: 12,
  },
  title: { fontSize: 24, fontWeight: 'bold', color: 'white' },
  writeBtn: { padding: 8 },
  searchRow: { paddingHorizontal: 20, marginBottom: 12 },
  searchInput: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: 'white',
    fontSize: 14,
  },
  list: { paddingHorizontal: 20, paddingBottom: 120 },
  postCard: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
  },
  postTitle: { color: 'white', fontSize: 16, fontWeight: '600', marginBottom: 6 },
  postContent: { color: '#94a3b8', fontSize: 13, lineHeight: 20, marginBottom: 10 },
  postMeta: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  postAuthor: { color: '#64748b', fontSize: 12 },
  postDate: { color: '#475569', fontSize: 11 },
  commentBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' },
  commentCount: { color: '#64748b', fontSize: 12 },
  empty: { color: '#475569', textAlign: 'center', marginTop: 60, fontSize: 14 },

  // Write Modal
  writeModal: { flex: 1, backgroundColor: '#0f172a' },
  writeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  writeCancel: { color: '#94a3b8', fontSize: 15 },
  writeModalTitle: { color: 'white', fontSize: 17, fontWeight: '600' },
  writeSubmit: { color: '#14b8a6', fontSize: 15, fontWeight: '600' },
  writeTitleInput: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  writeContentInput: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
    color: 'white',
    fontSize: 15,
    lineHeight: 24,
  },

  // Detail Modal
  detailModal: { flex: 1, backgroundColor: '#0f172a' },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  detailHeaderTitle: { color: 'white', fontSize: 17, fontWeight: '600' },
  detailContent: { padding: 20 },
  detailTitle: { color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  detailMeta: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  detailAuthor: { color: '#94a3b8', fontSize: 13 },
  detailDate: { color: '#475569', fontSize: 12 },
  detailBody: { color: '#e2e8f0', fontSize: 15, lineHeight: 24 },
  commentDivider: {
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    marginTop: 24,
    paddingTop: 16,
  },
  commentSectionTitle: { color: '#94a3b8', fontSize: 14, fontWeight: '600' },
  commentItem: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  commentAuthor: { color: '#94a3b8', fontSize: 13, fontWeight: '600', marginBottom: 4 },
  commentBody: { color: '#e2e8f0', fontSize: 14, lineHeight: 20 },
  commentDate: { color: '#475569', fontSize: 11, marginTop: 6 },
  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    backgroundColor: '#0f172a',
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: 'white',
    fontSize: 14,
  },
})
