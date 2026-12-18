import { initializeApp } from 'firebase/app'
import { GoogleAuthProvider, getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Firebase 웹 앱 설정 정보 (별도 .env 환경변수 없이 직접 연결)
const firebaseConfig = {
  apiKey: 'AIzaSyARxWEMYeMnOWBccSR1t9hgO1OdVFIs5Kg',
  authDomain: 'hbtest-bd5e3.firebaseapp.com',
  projectId: 'hbtest-bd5e3',
  storageBucket: 'hbtest-bd5e3.firebasestorage.app',
  messagingSenderId: '211301936020',
  appId: '1:211301936020:web:6573414c59477df9d3fd81',
}

// 관리자 권한을 가지는 구글 이메일 주소
export const ADMIN_EMAIL = 'zimwooo@gmail.com'

// Firebase 앱, 인증(Auth), 데이터베이스(Firestore) 초기화
const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
export const db = getFirestore(app)
