import type {Metadata} from 'next';import './globals.css';
export const metadata:Metadata={title:'multi cheat — code. play. repeat.',description:'Python, Java, JavaScript 실시간 코딩 게임 스튜디오'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ko"><body>{children}</body></html>}