import type {Metadata} from 'next';import './globals.css';
export const metadata:Metadata={title:'multi cheat — NULLBIT STUDIO',description:'시작 화면과 빈 IDE 워크스페이스 · UI 프로토타입',icons:{icon:'./brand-logo.png'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ko"><body>{children}</body></html>}
