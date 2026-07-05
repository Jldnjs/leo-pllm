"use client";

import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';

interface SimpleUser {
    member_no: number;
    email: string;
    mobile: string;
    name: string;
    end_date: string;
    is_active: boolean;
    role: string;
}

export default function AdminPage() {

    const router = useRouter();
    // 우측 등록 패널 열림/닫힘 상태 관리
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const [name, setName] = useState("");

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [mobile, setMobile] = useState("");
    const [role, setRole] = useState("USER");

    const [users, setUsers] = useState<SimpleUser[]>([]);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [editingUser, setEditingUser] = useState<SimpleUser | null>(null);

    const [searchType, setSearchType] = useState("name");
    const [searchKeyword, setSearchKeyword] = useState("");

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    const filteredUsers = users.filter((user) => {
        if (!searchKeyword) return true;

        const keyword = searchKeyword.toLowerCase();

        if (searchType === "name") return user.name.toLowerCase().includes(keyword);
        if (searchType === "email") return user.email.toLowerCase().includes(keyword);
        if (searchType === "mobile") return (user.mobile ?? "").toLowerCase().includes(keyword);
        return true;
    })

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

    const handleSelectOne = (id: number, checked: boolean) => {
        if (checked) {
            setSelectedIds((prev) => [...prev, id]);
        } else {
            setSelectedIds((prev) => prev.filter((item) => item !== id));
        }
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            const allIds = users.map((user) => user.member_no);
            setSelectedIds(allIds);
        } else {
            setSelectedIds([]);
        }
    }

    const handleOpenEditModal = (user: SimpleUser) => {
        setEditingUser({ ...user });
        setIsEditModalOpen(true);
    }

    const handleSaveEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;
        try {
            const res = await fetch(`${apiUrl}/admin/updateMember`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    member_no: editingUser.member_no,
                    email: editingUser.email,
                    name: editingUser.name,
                    mobile: editingUser.mobile,
                    is_active: editingUser.is_active
                }),
            });
            if (!res.ok) throw new Error("회원정보 수정에 실패했습니다.");

            alert("수정되었습니다.");
            setIsEditModalOpen(false);
            setEditingUser(null);
            fetchMembers();
        } catch (error: any) {
            console.error("수정 실패 :", error);
            alert(error.message)
        }
    }

    const handleDeleteMembers = async () => {
        if (selectedIds.length === 0) {
            alert("삭제할 직원이 선택되지않았습니다.");
            return;
        }
        if (!confirm(`선택한 ${selectedIds.length}명의 직원을 정말 삭제하시겠습니까?`)) {
            return;
        }
        try {
            //백엔드 삭제 호출
            const res = await fetch(`${apiUrl}/admin/deleteMembers`,
                {
                    method: "DELETE",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ member_no: selectedIds }),
                }
            );

            if (!res.ok) {
                throw new Error("삭제 처리에 실패하였습니다.");
            }
            alert(`${selectedIds.length}명의 직원이 삭제되었습니다.`);
            //목록 초기화
            setSelectedIds([]);
            //목록 업데이트
            fetchMembers();
        } catch (error: any) {
            console.error("삭제 실패", error);
            alert("삭제 처리에 실패하였습니다.");
        }
    }

    // 직원 리스트
    const fetchMembers = async () => {
        try {
            const response = await fetch(`${apiUrl}/admin/memberList`)
            if (!response.ok) throw new Error("데이터 로드 실패");

            const data: SimpleUser[] = await response.json();
            setUsers(data)
        } catch (error: any) {
            console.error("데이터 로드 실패 : ", error);
            alert(error.message);
        }
    };

    // 신규 직원 등록
    const handleSaveMember = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password || !name || !role) {
            alert('필수항목을 입력해주세요.');
            return;
        }

        try {
            const response = await fetch(`${apiUrl}/admin/saveMember`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password,
                    role: role,
                    mobile: mobile
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.detail || "회원 등록 실패");
            }

            alert(`${email}계정이 성공적으로 등록되었습니다.`);
            setIsPanelOpen(false);

            setName("");
            setEmail("");
            setPassword("");
            setRole("USER");
            setMobile("");
            //목록 업데이트
            fetchMembers();
        } catch (error: any) {
            console.error("등록에러 : ", error);
            alert(error.message);
        }
    };

    //

    // Escape 키 누르면 패널 닫히는 단축키 기능 (useEffect로 구현)
    useEffect(() => {
        fetchMembers();

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setIsPanelOpen(false);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);

    }, []);

    return (
        <div className="bg-background text-on-surface min-h-screen selection:bg-secondary-fixed custom-scrollbar overflow-x-hidden">


            {/* Sidebar Navigation */}
            <aside className="h-screen w-64 fixed left-0 top-0 flex flex-col py-6 border-r border-outline-variant bg-surface z-50">
                <div className="px-6 mb-10">
                    <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Leo AI</h1>
                </div>

                <div className="px-6 mt-auto">
                    <button
                        onClick={() => setIsPanelOpen(true)}
                        className="w-full py-3 bg-[#1A1A1A] text-white font-label-md text-label-md transition-all luxury-button-hover flex items-center justify-center gap-2"
                    >
                        <span className="material-symbols-outlined text-[18px]">신규 등록</span>

                    </button>
                </div>
            </aside>

            {/* Top App Bar */}
            <header className="flex justify-between items-center h-16 px-16 w-[calc(100%-16rem)] ml-64 bg-surface border-b border-outline-variant sticky top-0 z-40">
                <div className="flex items-center flex-1 max-w-xl">
                    <div>
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
                    </div>
                    <div>
                        <select className="w-32 bg-transparent border-b border-outline-variant focus:border-secondary transition-all outline-none py-1 font-body-md text-body-md"
                            value={searchType}
                            onChange={(e) => setSearchType(e.target.value)}
                        >
                            <option value="name">이름</option>
                            <option value="email">이메일</option>
                            <option value="mobile">전화번호</option>
                        </select>
                    </div>
                    <div className="relative w-full group">
                        <input className="w-full bg-transparent border-b border-outline-variant focus:border-secondary transition-all outline-none pl-10 py-1 font-body-md text-body-md"
                            placeholder="검색"
                            type="text"
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                        />
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <button className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-all">notifications</button>
                    <button className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-all" onClick={handleLogout}>Sign out</button>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="ml-64 p-6 max-w-[1440px] mx-auto min-h-[calc(100vh-64px)]">
                <div className="flex justify-between items-end mb-10">
                    <div>
                        <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Enterprise Members</h2>
                        <p className="font-body-md text-body-md text-on-surface-variant mt-1">Manage platform access and permissions for your team.</p>
                    </div>
                    <button
                        className="bg-[#1A1A1A] text-white px-8 py-3 font-label-md text-label-md transition-all luxury-button-hover flex items-center gap-2"
                        onClick={handleDeleteMembers}
                    >
                        <span className="material-symbols-outlined text-[20px]">삭제</span>

                    </button>
                </div>

                {/* Membership Table */}
                <div className="bg-surface-container-lowest border border-outline-variant overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-outline-variant bg-surface-container-low">
                                <th className="p-6 w-12">
                                    <input className="w-4 h-4 border-outline rounded-none text-secondary focus:ring-secondary"
                                        type="checkbox"
                                        checked={filteredUsers.length > 0 && selectedIds.length === filteredUsers.length}
                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                    />
                                </th>
                                <th className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider p-6">이름</th>
                                <th className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider p-6">권한</th>
                                <th className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider p-6">Email</th>
                                <th className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider p-6">전화번호</th>
                                <th className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider p-6">퇴사예정일</th>
                                <th className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider p-6">Status</th>
                                <th className="p-6">수정</th>
                            </tr>
                        </thead>
                        <tbody className="font-body-md text-body-md">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-12">데이터가 없습니다.</td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user.email} className="border-b border-outline-variant hover:bg-surface-bright transition-colors group">
                                        <td className="p-6"><input className="w-4 h-4 border-outline rounded-none text-secondary focus:ring-secondary"
                                            type="checkbox"
                                            value={user.member_no}
                                            checked={selectedIds.includes(user.member_no)}
                                            onChange={(e) => handleSelectOne(user.member_no, e.target.checked)}
                                        /></td>
                                        <td className="p-6 font-semibold text-on-surface">{user.name}</td>
                                        <td className="p-6 text-on-surface-variant">{user.role}</td>
                                        <td className="p-6 text-on-surface-variant">{user.email}</td>
                                        <td className="p-6 text-on-surface-variant">{user.mobile}</td>
                                        <td className="p-6 text-on-surface-variant">{user.end_date}</td>
                                        <td className="p-6 text-on-surface-variant">{user.is_active ? "활성" : "비활성"}</td>
                                        <td className="p-6"><button onClick={() => handleOpenEditModal(user)}
                                            className="font-semibold text-secondary hover:underline">수정</button></td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </main>

            {/* 🚪 Side Slide-out Form Panel (리액트 상태 제어 반영) */}
            <div
                className={`fixed inset-0 bg-[#1A1A1A]/20 transition-opacity duration-300 z-[60] ${isPanelOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
                onClick={() => setIsPanelOpen(false)}
            />
            <aside
                className={`fixed right-0 top-0 h-screen w-[480px] bg-white transition-transform duration-500 ease-in-out z-[70] flex flex-col border-l border-outline-variant shadow-2xl ${isPanelOpen ? "translate-x-0" : "translate-x-full"}`}
            >
                <div className="p-10 flex-1 overflow-y-auto custom-scrollbar">
                    <div className="flex justify-between items-start mb-12">
                        <div>
                            <h3 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">직원 등록</h3>
                            <p className="font-body-md text-body-md text-on-surface-variant mt-2">Provision a new account for your enterprise workspace.</p>
                        </div>
                        <button className="material-symbols-outlined text-on-surface-variant hover:text-error transition-all p-2" onClick={() => setIsPanelOpen(false)}>X</button>
                    </div>

                    <form className="space-y-10">
                        <div className="space-y-6">
                            <div className="relative">
                                <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-2">이름</label>
                                <input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-transparent border-b border-outline focus:border-secondary outline-none py-3 font-body-md text-body-md transition-all placeholder:text-outline-variant"
                                    placeholder="김레오"
                                    type="text"
                                />
                            </div>
                            <div className="relative">
                                <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-2">Email</label>
                                <input
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-transparent border-b border-outline focus:border-secondary outline-none py-3 font-body-md text-body-md transition-all placeholder:text-outline-variant"
                                    placeholder="leo@leopard.co.kr"
                                    type="email"
                                />
                            </div>
                            <div className="relative">
                                <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-2">전화번호</label>
                                <input
                                    value={mobile}
                                    onChange={(e) => setMobile(e.target.value)}
                                    className="w-full bg-transparent border-b border-outline focus:border-secondary outline-none py-3 font-body-md text-body-md transition-all placeholder:text-outline-variant"
                                    placeholder="01012345678"
                                    type="tel"
                                />
                            </div>
                            <div className="relative">
                                <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-2">비밀번호</label>
                                <input
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-transparent border-b border-outline focus:border-secondary outline-none py-3 font-body-md text-body-md transition-all placeholder:text-outline-variant"
                                    placeholder="비밀번호 입력"
                                    type="password"
                                />
                            </div>
                        </div>
                        <div className="pt-8 leopard-pattern p-6 border border-outline-variant/30">
                            <h4 className="font-label-sm text-label-sm text-on-surface font-bold uppercase mb-4">Role & Access</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    className={`p-4 text-left transition-all border rounded-none ${role === "USER" ? "border-gold-accent bg-surface-container-low ring-1 ring-gold-accent" : "border-outline-variant hover:border-gold-accent"}`}
                                    onClick={() => setRole("USER")}
                                    type="button"
                                >
                                    <span className={`block font-label-md text-label-md ${role === "USER" ? "text-gold-accent font-bold" : "text-on-surface"}`}>Member</span>
                                    <span className="text-xs text-on-surface-variant">Basic AI access</span>
                                </button>
                                <button
                                    className={`p-4 text-left transition-all border rounded-none ${role === "ADMIN" ? "border-gold-accent bg-surface-container-low ring-1 ring-gold-accent" : "border-outline-variant hover:border-gold-accent"}`}
                                    onClick={() => setRole("ADMIN")}
                                    type="button"
                                >
                                    <span className={`block font-label-md text-label-md ${role === "ADMIN" ? "text-gold-accent font-bold" : "text-on-surface"}`}>Admin</span>
                                    <span className="text-xs text-on-surface-variant">Full platform control</span>
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
                <div className="p-10 border-t border-outline-variant flex gap-4 bg-surface-container-lowest">
                    <button className="flex-1 py-4 border border-outline text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-all" onClick={() => setIsPanelOpen(false)}>취소</button>
                    <button className="flex-1 py-4 bg-[#1A1A1A] text-white font-label-md text-label-md luxury-button-hover transition-all" onClick={handleSaveMember}> 저장 </button>
                </div>
            </aside>
            {
                isEditModalOpen && editingUser && (
                    <div className="fixed inset-0 bg-black/50 z-[80] flex items-center justify-center">
                        <div className="bg-white p-8 rounded-lg w-[440px] shadow-2xl border border-outline-variant space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="font-headline-sm text-lg font-bold text-on-surface">회원 정보 수정</h3>
                                <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-black">X</button>
                            </div>

                            <form onSubmit={handleSaveEdit} className="space-y-4 text-sm">
                                <div>
                                    <label className="block text-xs uppercase text-gray-500 mb-1">이름</label>
                                    <input
                                        type="text"
                                        value={editingUser.name}
                                        onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                                        className="w-full border-b border-gray-300 py-2 outline-none focus:border-black font-semibold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs uppercase text-gray-500 mb-1">전화번호</label>
                                    <input
                                        type="text"
                                        value={editingUser.mobile}
                                        onChange={(e) => setEditingUser({ ...editingUser, mobile: e.target.value })}
                                        className="w-full border-b border-gray-300 py-2 outline-none focus:border-black"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs uppercase text-gray-500 mb-1">계정 활성화 여부</label>
                                    <select
                                        value={editingUser.is_active ? "true" : "false"}
                                        onChange={(e) => setEditingUser({ ...editingUser, is_active: e.target.value === "true" })}
                                        className="w-full border border-gray-300 p-2 rounded mt-1 bg-white"
                                    >
                                        <option value="true">활성 (Active)</option>
                                        <option value="false">비활성 (Inactive)</option>
                                    </select>
                                </div>

                                <div className="flex justify-end gap-3 pt-6">
                                    <button
                                        type="button"
                                        onClick={() => setIsEditModalOpen(false)}
                                        className="px-5 py-2 border border-gray-300 rounded hover:bg-gray-100"
                                    >
                                        취소
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-5 py-2 bg-[#1A1A1A] text-white rounded luxury-button-hover"
                                    >
                                        저장
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div>
    );

}