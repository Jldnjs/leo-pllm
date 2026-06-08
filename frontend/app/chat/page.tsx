"use client"

import { useState, useEffect } from "react"
import Image from 'next/image';

export default function ChatPage() {
    const [input, setInput] = useState('');

    return (
        <div className="min-h-screen">
            {/* SideNavBar */}
            <aside className="h-screen w-64 fixed left-0 top-0 bg-surface border-r border-outline-variant flex flex-col py-6 z-50">
                <div className="px-6 mb-8">
                    <h1 className="text-2xl font-bold text-on-surface font-['Hanken_Grotesk']">Leo AI</h1>
                    <p className="text-xs text-on-surface-variant opacity-70 font-semibold tracking-wider">employee
                    </p>
                </div>

                <button className="mx-4 mb-6 px-4 py-3 text-sm font-medium rounded-lg bg-on-secondary-container text-white flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-95">
                    새 채팅
                </button>
                <nav className="flex-1 space-y-1">
                    <div className="flex items-center gap-3 px-4 py-3 text-on-surface border-l-4 border-secondary font-bold bg-surface-container-high">

                        <span className="text-sm">채팅 목록</span>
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
                        <a className="text-on-surface-variant text-xs hover:text-primary transition-all" href="#">Docs</a>
                        <a className="text-on-surface-variant text-xs hover:text-primary transition-all" href="#">Support</a>
                        <a className="text-on-surface-variant text-xs hover:text-primary transition-all" href="#">Enterprise</a>
                    </nav>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-4 border-l border-outline-variant pl-6">
                        <span className="material-symbols-outlined text-on-surface-variant cursor-pointer hover:text-primary transition-all">notifications</span>
                        <span className="material-symbols-outlined text-on-surface-variant cursor-pointer hover:text-primary transition-all">help_outline</span>
                        <div className="relative w-8 h-8 rounded-full border border-outline-variant overflow-hidden">
                            <Image
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDglWpIPTueWbqpnYoRX0LPpbIxBNa78PnHXxtIZPe027OAe3V8etXtbPttrocs_-pVpceQJGyg1KxLGVUM7lswb7caoGjFO8KlvJFyVb6T_T4_naO-qZd5bUbhCNZ1zV38ufpHClNhGTcNRnRxqW1y2fRjNQbZkcVTdD1Mt6uuhqlBD1-8u5EwBMjFAFQUX1tupcwv23U7UgP6qNkUmbE8H4x4QmRyiOumARUInb6dqhFQwkNnT-3uO6zJyt-wBN7CVTwnU1n5Yvil"
                                alt="Executive User Profile"
                                fill
                                sizes="32px"
                                className="object-cover"
                            />
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content Layout */}
            <main className="ml-64 flex h-[calc(100vh-64px)]">
                {/* Chat Area (Center Column) */}
                <section className="flex-1 flex flex-col relative bg-surface-container-lowest">

                    {/* Chat Messages Scrollable */}
                    <div className="flex-1 overflow-y-auto px-16 py-8 space-y-8">
                        {/* AI Message */}
                        <div className="flex items-start gap-4 max-w-3xl">
                            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                            </div>
                            <div className="flex flex-col gap-2">
                                <p className="text-sm leading-relaxed">Hello. I've analyzed the latest market projections. Would you like to review the updated growth models or proceed with the resource allocation simulation?</p>
                            </div>
                        </div>

                        {/* User Message */}
                        <div className="flex flex-row-reverse items-start gap-4 max-w-3xl ml-auto">
                            <div className="flex flex-col items-end gap-2">
                                <div className="bg-secondary p-5 rounded-xl text-surface shadow-md">
                                    <p className="text-sm leading-relaxed">Let's see the resource allocation code for the Python simulation first.</p>
                                </div>
                                <span className="text-[10px] text-on-surface-variant px-2">10:43 AM</span>
                            </div>
                        </div>

                        {/* AI Message with Code Block */}
                        <div className="flex items-start gap-4 max-w-4xl">
                            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                            </div>
                            <div className="flex flex-col gap-2 w-full">
                                <p className="text-sm leading-relaxed">Certainly. Here is a high-level Python implementation of the allocation logic using a weighted distribution model:</p>

                                {/* Code Block */}
                                <div className="rounded-lg overflow-hidden bg-[#1a1a1a] border border-outline shadow-xl">
                                    <div className="bg-[#2a2a2a] px-4 py-2 flex justify-between items-center border-b border-[#3a3a3a]">
                                        <span className="text-[11px] text-outline-variant font-mono uppercase tracking-wider">python</span>
                                        <button className="flex items-center gap-1 text-[11px] text-outline-variant hover:text-surface transition-colors">
                                            <span className="material-symbols-outlined text-[14px]">content_copy</span>
                                            Copy Code
                                        </button>
                                    </div>
                                    <pre className="p-6 text-[13px] leading-relaxed overflow-x-auto code-syntax">
                                        <code className="text-white">
                                            <span className="text-secondary">def</span> <span className="text-secondary-fixed-dim">allocate_resources</span>(budget, weight_map):{"\n"}
                                            {"    "}<span className="text-on-tertiary-container italic"># Calculate total weights for normalization</span>{"\n"}
                                            {"    "}total_weight = <span className="text-secondary-fixed-dim">sum</span>(weight_map.values()){"\n"}
                                            {"    "}allocation = {"{}"}{"\n\n"}
                                            {"    "}<span className="text-secondary">for</span> sector, weight <span className="text-secondary">in</span> weight_map.items():{"\n"}
                                            {"        "}<span className="text-on-tertiary-container italic"># Precision allocation based on enterprise constraints</span>{"\n"}
                                            {"        "}share = (weight / total_weight) * budget{"\n"}
                                            {"        "}allocation[sector] = <span className="text-secondary-fixed-dim">round</span>(share, <span className="text-tertiary-fixed">2</span>){"\n"}
                                            {"    "}{"\n"}
                                            {"    "}<span className="text-secondary">return</span> allocation{"\n\n"}
                                            <span className="text-on-tertiary-container italic"># Execute simulation</span>{"\n"}
                                            result = allocate_resources(<span className="text-tertiary-fixed">1000000</span>, {"{"}<span className="text-secondary-fixed">&quot;Research&quot;</span>: <span className="text-tertiary-fixed">0.4</span>, <span className="text-secondary-fixed">&quot;Ops&quot;</span>: <span className="text-tertiary-fixed">0.6</span>{"}"})
                                        </code>
                                    </pre>
                                </div>
                            </div>
                            <span className="text-[10px] text-on-surface-variant px-2">10:43 AM</span>
                        </div>
                    </div>

                    {/* Message Input Area */}
                    <div className="p-8 bg-surface-container-lowest border-t border-outline-variant/30">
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
                                />
                                <button className="bg-inverse-surface text-surface w-10 h-10 rounded-lg flex items-center justify-center hover:opacity-90 active:scale-95 transition-all">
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