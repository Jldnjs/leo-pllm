"use client"

import { useState, useEffect, useRef } from "react"
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { use } from 'react';
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const parseMessageContent = (text: string) => {
    if (!text) return [];
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part) => {
        if (part.startsWith("```") && part.endsWith("```")) {
            const match = part.match(/```(\w*)\r?\n?([\s\S]*?)```/);
            const language = match && match[1] ? match[1] : "code";
            const content = match && match[2] ? match[2] : part.slice(3, -3);
            return { type: "code" as const, language, content: content.trim() };
        }
        return { type: "text" as const, content: part };
    });
};

export default function ChatRoomPage({ params }: { params: Promise<{ roomId: string }> }) {
    const router = useRouter();
    const param = use(params);
    const roomId = param.roomId;
    const hasCalledApi = useRef(false);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    const [input, setInput] = useState('');
    const [isChatListOpen, setIsChatListOpen] = useState(false);
    const [message, setMessage] = useState<{ sender: 'USER' | 'AI', text: string }[]>([]);
    const [chatList, setChatList] = useState<{ id: string, title: string }[]>([]);

    useEffect(() => {
        const firstMsg = sessionStorage.getItem('temp_first_msg');

        if (firstMsg && !hasCalledApi.current) {
            hasCalledApi.current = true;

            sessionStorage.removeItem('temp_first_msg');
            setInput(firstMsg);
            sendMessage(firstMsg);

        }

        fetchMessageHistory();
        fetchChatList();
    }, [])

    const handleLogout = async () => {
        try {
            const res = await fetch(`${apiUrl}/logout`, {
                method: "POST",
                credentials: "include"
            });
            if (res.ok) {
                alert("로그아웃 되었습니다.");
                router.push("/");
            } else {
                alert("로그아웃 처리에 실패하였습니다.")
            }
        } catch (err) {
            console.error("로그아웃 실패 : ", err);
            alert("로그아웃 처리에 실패하였습니다.");
        }
    }

    const handleChatRoomClick = (newRoomId: string) => {
        router.push(`/chat/${newRoomId}`);
    }

    const fetchMessageHistory = async () => {
        try {
            const response = await fetch(`${apiUrl}/user/chat/message/${roomId}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
            })

            if (!response.ok) throw new Error("채팅 기록을 불러오지 못했습니다.");

            const data = await response.json();
            const formattedMessages = data.map((item: any) => ({
                sender: item.role === 'user' ? 'USER' : 'AI',
                text: item.content
            }));
            setMessage(formattedMessages);
        } catch (error: any) {
            console.error("채팅 기록 에러: ", error);
            alert(error.message);
        }
    }

    const fetchChatList = async () => {
        try {
            const response = await fetch(`${apiUrl}/user/chat/list`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
            });

            if (!response.ok) throw new Error("채팅 목록을 불러오지 못했습니다.");

            const data = await response.json();
            setChatList(data);

        } catch (error: any) {
            console.error("채팅 목록 에러: ", error);
            alert(error.message);
        }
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

            if (room_id === roomId) {
                router.push("/chat");
            } else {
                fetchChatList();
            }

        } catch (e) {
            console.error("삭제 실패:", e);
            alert("삭제 처리에 실패하였습니다.")
        }

    }

    const sendMessage = async (content: string) => {
        const isFirstMessage = message.length === 0;
        setMessage((prev) => [
            ...prev,
            { sender: 'USER', text: content },
            { sender: 'AI', text: '' } // <- 이 빈 방에 글자를 차곡차곡 채울 겁니다!
        ]);

        setInput('');

        try {
            const response = await fetch(`${apiUrl}/user/chat/sendMessage`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    room_id: roomId,
                    content: content.trim()
                })
            });

            if (!response.ok) throw new Error("서버 통신 에러");

            const reader = response.body?.getReader();
            const decoder = new TextDecoder("utf-8");
            let buffer = "";

            if (!reader) return;

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || "";

                for (const line of lines) {
                    if (line.trim() === '') continue;

                    // 무조건 'data:' 부분만 
                    if (line.startsWith('data:')) {
                        // 정규식으로 data: 와 그 뒤의 공백까지 한 번에 날림
                        const jsonStr = line.replace(/^data:\s*/, '');

                        try {
                            const parsed = JSON.parse(jsonStr);
                            const text = parsed.text;

                            setMessage((prev) => {
                                const newMessages = [...prev];
                                const lastIndex = newMessages.length - 1;
                                // 방어 코드: 배열이 비어있거나 마지막 항목이 AI 메시지가 아니면 무시
                                if (lastIndex < 0 || newMessages[lastIndex].sender !== 'AI') {
                                    return prev;
                                }
                                newMessages[lastIndex] = {
                                    ...newMessages[lastIndex],
                                    text: newMessages[lastIndex].text + text
                                };
                                return newMessages;
                            });
                        } catch (e) {
                            console.error("JSON 파싱 에러 난 문자열:", jsonStr);
                        }
                    }
                }
            }

            if (isFirstMessage) {
                fetchChatList();
            }

        } catch (error) {
            console.log(error)
            alert("메시지를 보내는 중 오류가 발생했습니다.");
            // 에러가 났을 때, 만들다 만 마지막 AI 메시지를 지워주는 방어 로직
            setMessage((prev) => prev.filter((_, idx) => idx !== prev.length - 1));
        }
    }

    const handleNewChat = () => {
        const newRoomId = window.crypto.randomUUID();
        router.push(`/chat/${newRoomId}`);
    }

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
                                            className="group flex items-center justify-between gap-3 px-8 py-2 text-sm text-on-surface-variant hover:bg-surface-container cursor-pointer"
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

                    {/* Chat Messages Scrollable */}
                    <div className="flex-1 overflow-y-auto px-16 py-8 space-y-8">

                        {message.map((msg, index) => {
                            const isUser = msg.sender === "USER";
                            const parts = parseMessageContent(msg.text);

                            return (
                                <div key={index} className={isUser ? "flex flex-row-reverse items-start gap-4 max-w-3xl ml-auto" : "flex items-start gap-4 max-w-3xl"}>
                                    <div className={`flex flex-col gap-2 w-full ${isUser ? "items-end" : "items-start"}`}>

                                        {isUser ? (
                                            <div className="bg-secondary p-5 rounded-xl text-surface shadow-md max-w-max">
                                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                            </div>
                                        ) : (
                                            <div className="bg-surface-container-high p-5 rounded-xl shadow-md max-w-max w-full text-on-surface prose prose-sm max-w-none prose-invert">
                                                <ReactMarkdown
                                                    remarkPlugins={[remarkGfm]}
                                                    components={{
                                                        code({ node, className, children, ...props }) {
                                                            const match = /language-(\w+)/.exec(className || '');
                                                            const language = match ? match[1] : 'code';
                                                            const isBlock = match || String(children).includes('\n');

                                                            return isBlock ? (
                                                                <div className="rounded-lg overflow-hidden bg-[#1a1a1a] border border-outline shadow-xl my-2 w-full">
                                                                    <div className="bg-[#2a2a2a] px-4 py-2 flex justify-between items-center border-b border-[#3a3a3a]">
                                                                        <span className="text-[11px] text-outline-variant font-mono uppercase tracking-wider">{language}</span>
                                                                        <button
                                                                            className="flex items-center gap-1 text-[11px] text-outline-variant hover:text-surface transition-colors"
                                                                            onClick={() => navigator.clipboard.writeText(String(children).replace(/\n$/, ''))}
                                                                        >
                                                                            <span className="material-symbols-outlined text-[14px]">content_copy</span>
                                                                            Copy Code
                                                                        </button>
                                                                    </div>
                                                                    <pre className="p-6 text-[13px] leading-relaxed overflow-x-auto code-syntax">
                                                                        <code className="text-white whitespace-pre" {...props}>{children}</code>
                                                                    </pre>
                                                                </div>
                                                            ) : (
                                                                /* 문장 중간에 들어가는 `짧은 코드` 디자인 */
                                                                <code className="bg-surface-container px-1.5 py-0.5 rounded text-sm font-mono text-[#ff8b8b]" {...props}>
                                                                    {children}
                                                                </code>
                                                            );
                                                        }
                                                    }}
                                                >
                                                    {msg.text}
                                                </ReactMarkdown>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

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
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && !e.shiftKey) {
                                            e.preventDefault();
                                            sendMessage(input);
                                        }
                                    }}
                                />
                                <button className="bg-inverse-surface text-surface w-10 h-10 rounded-lg flex items-center justify-center hover:opacity-90 active:scale-95 transition-all" onClick={() => sendMessage(input)}>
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