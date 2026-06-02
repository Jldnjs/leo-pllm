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
                    <p className="text-xs text-on-surface-variant opacity-70 font-semibold tracking-wider">Elite Tier</p>
                </div>

                <button className="mx-4 mb-6 px-4 py-3 bg-[#f6faff] text-gray-600 text-sm font-medium rounded flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-95">
                    <span className="material-symbols-outlined text-[20px]">add</span>
                    New Chat
                </button>
                <nav className="flex-1 space-y-1">
                    <div className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container transition-colors duration-200 cursor-pointer">
                        <span className="material-symbols-outlined">dashboard</span>
                        <span className="text-sm font-medium">Workspace</span>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-3 text-on-surface border-l-4 border-secondary font-bold bg-surface-container-high">
                        <span className="material-symbols-outlined">chat_bubble</span>
                        <span className="text-sm">Chat History</span>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container transition-colors duration-200 cursor-pointer">
                        <span className="material-symbols-outlined">auto_awesome</span>
                        <span className="text-sm font-medium">Prompt Library</span>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container transition-colors duration-200 cursor-pointer">
                        <span className="material-symbols-outlined">insights</span>
                        <span className="text-sm font-medium">Analytics</span>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container transition-colors duration-200 cursor-pointer">
                        <span className="material-symbols-outlined">settings</span>
                        <span className="text-sm font-medium">Settings</span>
                    </div>
                </nav>

                <div className="px-4 mt-auto">
                    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-container transition-all cursor-pointer">
                        <div className="relative w-8 h-8 rounded-full bg-surface-variant overflow-hidden">
                            <Image
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAG3fGvL4W8NBpftsRFJALIQw8Ym1cAKpmS89iOvxCqKAhZIdhme0vSOMpVlXONyT13XRtiVdq_47DmOjhZtVbOj9nl9vsPKOIUnKFt9IYJAycpWqX_cKU88FSnkZpYM1BozKWK5FdpvKKuV4TR_B6buA21ny7L4N80QUAPekKOZgOMUl8YBhpJ33nx3nwB_p1ZJDjorBKLQ5sgG5vwi4L2n_4FT4-yTDz-fwxWT5PVg3n8HeMVnrUSQ0lQIXjC4u3IgdZQHCt6Eh7q"
                                alt="User Workspace Avatar"
                                fill
                                sizes="32px"
                                className="object-cover"
                            />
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
                                <span className="material-symbols-outlined text-surface text-[18px]">auto_awesome</span>
                            </div>
                            <div className="flex flex-col gap-2">
                                <div className="bg-surface-container-low p-5 rounded-xl border border-outline-variant/30 text-on-surface shadow-sm">
                                    <p className="text-sm leading-relaxed">Hello. I've analyzed the latest market projections. Would you like to review the updated growth models or proceed with the resource allocation simulation?</p>
                                </div>
                                <span className="text-[10px] text-on-surface-variant px-2">10:42 AM</span>
                            </div>
                        </div>

                        {/* User Message */}
                        <div className="flex flex-row-reverse items-start gap-4 max-w-3xl ml-auto">
                            <div className="w-8 h-8 rounded-full bg-inverse-surface flex items-center justify-center shrink-0">
                                <span className="material-symbols-outlined text-surface text-[18px]">person</span>
                            </div>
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
                                <span className="material-symbols-outlined text-surface text-[18px]">auto_awesome</span>
                            </div>
                            <div className="flex flex-col gap-2 w-full">
                                <div className="bg-surface-container-low p-5 rounded-xl border border-outline-variant/30 text-on-surface shadow-sm space-y-4">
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
                    </div>

                    {/* Message Input Area */}
                    <div className="p-8 bg-surface-container-lowest border-t border-outline-variant/30">
                        <div className="max-w-4xl mx-auto relative">
                            {/* Leopard Accent Strip */}
                            <div className="absolute -top-1 left-4 right-4 h-[2px] leopard-accent opacity-30"></div>
                            <div className="flex items-end gap-4 p-4 bg-white border border-outline-variant rounded-xl shadow-lg transition-all focus-within:border-secondary focus-within:ring-1 focus-within:ring-secondary/20">
                                <button className="p-2 text-on-surface-variant hover:text-secondary transition-colors">
                                    <span className="material-symbols-outlined">attach_file</span>
                                </button>
                                <textarea
                                    className="flex-1 border-none focus:ring-0 text-sm py-2 resize-none bg-transparent placeholder:text-outline"
                                    placeholder="Describe your next enterprise objective..."
                                    rows={1}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                />
                                <button className="bg-inverse-surface text-surface w-10 h-10 rounded-lg flex items-center justify-center hover:opacity-90 active:scale-95 transition-all">
                                    <span className="material-symbols-outlined">arrow_upward</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Session Details (Right Sidebar) */}
                <aside className="w-80 bg-surface border-l border-outline-variant py-8 px-6 flex flex-col gap-8">
                    <h2 className="text-lg font-bold text-on-surface flex items-center gap-2">
                        <span className="material-symbols-outlined text-secondary">info</span>
                        Session Details
                    </h2>

                    {/* Metrics Bento Grid */}
                    <div className="grid grid-cols-1 gap-4">
                        <div className="bg-white border border-outline-variant p-4 rounded-lg">
                            <div className="flex items-baseline gap-2"></div>
                            <div className="w-full bg-surface-variant h-1.5 rounded-full mt-3 overflow-hidden">
                                <div className="bg-secondary h-full" style={{ width: '15%' }}></div>
                            </div>
                        </div>
                        <div className="bg-white border border-outline-variant p-4 rounded-lg"></div>
                    </div>

                    {/* Shared Files Section */}
                    <div>
                        <p className="text-xs text-on-surface-variant mb-4 uppercase tracking-widest font-bold">Shared Resources</p>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 p-3 bg-surface-container-low rounded-lg border border-outline-variant/30 hover:border-secondary/50 cursor-pointer transition-all">
                                <div className="w-10 h-10 bg-white rounded flex items-center justify-center border border-outline-variant">
                                    <span className="material-symbols-outlined text-on-surface-variant">description</span>
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <p className="text-sm text-on-surface truncate">Q4_Growth_Plan.pdf</p>
                                    <p className="text-[11px] text-on-surface-variant">2.4 MB • PDF</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-surface-container-low rounded-lg border border-outline-variant/30 hover:border-secondary/50 cursor-pointer transition-all">
                                <div className="w-10 h-10 bg-white rounded flex items-center justify-center border border-outline-variant">
                                    <span className="material-symbols-outlined text-on-surface-variant">table_chart</span>
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <p className="text-sm text-on-surface truncate">Revenue_Projection.xlsx</p>
                                    <p className="text-[11px] text-on-surface-variant">840 KB • Excel</p>
                                </div>
                            </div>
                        </div>
                        <button className="w-full mt-4 py-2 border border-outline-variant rounded text-xs font-semibold hover:bg-surface-container-high transition-colors text-on-surface">
                            View All Files
                        </button>
                    </div>

                    {/* Premium Status Accent */}
                    <div className="mt-auto relative rounded-xl overflow-hidden p-6 text-center border border-secondary/20">
                        <div className="absolute inset-0 leopard-accent opacity-5"></div>
                        <span className="material-symbols-outlined text-secondary text-[32px] mb-2" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                        <p className="text-sm font-bold text-on-surface">Enterprise Verified</p>
                        <p className="text-[11px] text-on-surface-variant mt-1 leading-relaxed">Your session is protected by end-to-end luxury-grade encryption.</p>
                    </div>
                </aside>
            </main>
        </div>
    );
}