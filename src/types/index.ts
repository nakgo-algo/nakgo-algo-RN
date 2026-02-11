// 사용자
export interface User {
  id: string
  nickname: string
  profileImage: string | null
  provider: 'kakao' | 'demo'
}

// 낚시 규제 어종
export interface FishSpecies {
  id: number
  name: string
  minLength: number | null
  bannedMonths: number[]
  bannedPeriod: string | null
}

// 규제 정보
export interface Regulation {
  region: string
  species: FishSpecies[]
}

// 게시글
export interface Post {
  id: number
  title: string
  content: string
  author: string
  createdAt: string
  commentCount: number
}

// 댓글
export interface Comment {
  id: number
  content: string
  author: string
  createdAt: string
}

// 제보
export interface Report {
  id: number
  type: string
  title: string
  location: string
  description: string
  status: 'pending' | 'in_progress' | 'completed'
  author: string
  createdAt: string
}

// 포인트 (낚시 장소)
export interface FishingPoint {
  id: number
  name: string
  memo: string
  lat: number
  lng: number
  createdAt: string
}

// 낚시 금지/제한 구역
export interface FishingZone {
  id: string
  name: string
  type: 'prohibited' | 'restricted'
  restriction?: string
  geometry: 'polygon' | 'multipolygon'
  coordinates: { lat: number; lng: number }[][] | { lat: number; lng: number }[]
}

// 벌금 정보
export interface FineInfo {
  id: number
  violation: string
  law: string
  fine: string
  description: string
}

// 네비게이션 타입
export type RootTabParamList = {
  Map: undefined
  Check: undefined
  Camera: undefined
  Community: undefined
  Profile: undefined
}
