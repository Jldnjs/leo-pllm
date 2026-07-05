"use client"

import { useState, useEffect } from "react"
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function ChatPage() {
    const router = useRouter();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    const [input, setInput] = useState('');
    const [isChatListOpen, setIsChatListOpen] = useState(false);
    const [chatList, setChatList] = useState<{ id: string, title: string }[]>([]);


    const handleLogout = async () => {
        try {
            const res = await fetch(`${apiUrl}/logout`, {
                method: "POST",
                credentials: "include"
            });

            if (res.ok) {
                alert('로그아웃 되었습니다.');
                router.push('/')
            } else {
                alert('로그아웃 처리에 실패하였습니다.');
            }
        } catch (err) {
            console.error("로그아웃 실패", err)
            alert("로그아웃 처리에 실패하였습니다.")
        }
    }

    const fetchChatList = async () => {
        try {
            const response = await fetch(`${apiUrl}/user/chat/list`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
            });
            if (!response.ok) throw new Error("채팅리스트 불러오기 실패");
            const data = await response.json();
            setChatList(data);

        } catch (err) {
            console.error("채팅리스트 불러오기 실패 : ", err);
            alert(err);
        }
    }

    //키보드 눌릴때마다 실행
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        //한글 입력시 엔터치면 두번전송 방지
        if (e.nativeEvent.isComposing) return;

        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    }

    const handleSendMessage = async () => {
        if (!input.trim()) return;

        const newRoomId = window.crypto.randomUUID();
        sessionStorage.setItem('temp_first_msg', input.trim());
        console.log("메시지 전송 :", input);
        router.push(`/chat/${newRoomId}`);
        setInput('');
    }

    const handleNewChat = () => {
        const newRoomId = window.crypto.randomUUID();
        router.push(`/chat/${newRoomId}`);
    }

    const handleChatRoomClick = (newRoomId: string) => {
        router.push(`/chat/${newRoomId}`);
    }

    const handleDeleteChat = async (room_id: string) => {
        if (!room_id) throw new Error("채팅방이 없습니다.");
        alert("해당 채팅방을 삭제할까요?");
        try {
            const res = await fetch(`${apiUrl}/user/chat/deleteChatRoom/${room_id}`,
                {
                    method: "DELETE",
                }
            );

            if (!res.ok) {
                throw new Error("삭제 처리에 실패하였습니다.");
            }
            alert("삭제가 완료되었습니다.");

            fetchChatList();

        } catch (e) {
            console.error("삭제 실패:", e);
            alert("삭제 처리에 실패하였습니다.")
        }

    }

    //화면 로딩되자마자 실행
    useEffect(() => {
        fetchChatList();
    }, [])

    return (
        <div className="min-h-screen">
            {/* SideNavBar */}
            <aside className="h-screen w-64 fixed left-0 top-0 bg-surface border-r border-outline-variant flex flex-col py-6 z-50">
                <div className="px-6 mb-8">
                    <h1 className="text-2xl font-bold text-on-surface font-['Hanken_Grotesk']">Leo AI</h1>
                    <p className="text-xs text-on-surface-variant opacity-70 font-semibold tracking-wider">employee
                    </p>
                </div>

                <button className="mx-4 mb-6 px-4 py-3 text-sm font-medium rounded-lg bg-on-secondary-container text-white flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-95" onClick={handleNewChat}>
                    새 채팅
                </button>
                <nav className="flex-1 space-y-1">
                    <div>
                        <div onClick={() => setIsChatListOpen(!isChatListOpen)}
                            className={`flex items-center justify-between gap-3 px-4 py-3 cursor-pointer transition-colors duration-200
                                    ${isChatListOpen
                                    ? 'text-on-surface border-l-4 border-secondary font-bold bg-surface-container-high'
                                    : 'text-on-surface-variant hover:bg-surface-container font-medium' // 닫혔을 때 (기존 '라이브러리' 스타일)
                                }`}>
                            <span className="text-sm">채팅 목록</span>
                        </div>
                        <div>
                            {isChatListOpen && (
                                <ul className="flex flex-col py-2">
                                    {chatList.map((chat) => (
                                        <li
                                            key={chat.id}
                                            onClick={() => handleChatRoomClick(chat.id)}
                                            className="group flex items-center justify-between gap-3 px-8 py-2 text-sm text-on-surface-variant hover:bg-surface-container cursor-pointer truncate"
                                        >
                                            <span className="truncate">{chat.title}</span>
                                            <span className="invisible group-hover:visible text-xs text-error shrink-0"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteChat(chat.id)
                                                }}>
                                                삭제</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container transition-colors duration-200 cursor-pointer">

                        <span className="text-sm font-medium">라이브러리</span>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container transition-colors duration-200 cursor-pointer">
                        <span className="text-sm font-medium">설정</span>
                    </div>
                </nav>

                <div className="px-4 mt-auto">
                    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-container transition-all cursor-pointer">
                        <div className="relative w-8 h-8 rounded-full bg-surface-variant overflow-hidden">

                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-semibold">User Account</span>
                            <span className="text-[10px] uppercase tracking-widest text-secondary font-bold">Pro Account</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* TopNavBar */}
            <header className="flex justify-between items-center h-16 ml-64 px-8 sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-outline-variant">
                <div className="flex items-center gap-8">
                    <div className="relative">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
                        <input
                            className="pl-10 pr-4 py-1.5 bg-surface-container-low border-none rounded-full text-xs focus:ring-1 focus:ring-secondary w-64"
                            placeholder="Search sessions..."
                            type="text"
                        />
                    </div>
                    <nav className="hidden md:flex items-center gap-6">
                        {/* <a className="text-on-surface-variant text-xs hover:text-primary transition-all" href="#">Docs</a>
                        <a className="text-on-surface-variant text-xs hover:text-primary transition-all" href="#">Support</a>
                        <a className="text-on-surface-variant text-xs hover:text-primary transition-all" href="#">Enterprise</a> */}
                    </nav>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-4 border-l border-outline-variant pl-6">
                        <span className="material-symbols-outlined text-on-surface-variant cursor-pointer hover:text-primary transition-all" onClick={handleLogout}>logout</span>
                    </div>
                </div>
            </header>

            {/* Main Content Layout */}
            <main className="ml-64 flex h-[calc(100vh-64px)]">
                {/* Chat Area (Center Column) */}
                <section className="flex-1 flex flex-col relative bg-surface-container-lowest">



                    {/* Message Input Area */}
                    <div className="mt-auto p-8 bg-surface-container-lowest border-t border-outline-variant/30">
                        <div className="max-w-4xl mx-auto relative">
                            {/* Leopard Accent Strip */}
                            <div className="absolute -top-1 left-4 right-4 h-[2px] leopard-accent opacity-30"></div>
                            <div className="flex items-end gap-4 p-4 bg-white border border-outline-variant rounded-xl shadow-lg transition-all focus-within:border-secondary focus-within:ring-1 focus-within:ring-secondary/20">
                                <button className="p-2 text-on-surface-variant hover:text-secondary transition-colors">
                                    <span className="material-symbols-outlined">+</span>
                                </button>
                                <textarea
                                    className="flex-1 border-none focus:ring-0 text-sm py-2 resize-none bg-transparent placeholder:text-outline"
                                    placeholder="Leo에게 물어보기"
                                    rows={1}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                />
                                <button className="bg-inverse-surface text-surface w-10 h-10 rounded-lg flex items-center justify-center hover:opacity-90 active:scale-95 transition-all" onClick={handleSendMessage}>
                                    <span className="material-symbols-outlined">send</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}