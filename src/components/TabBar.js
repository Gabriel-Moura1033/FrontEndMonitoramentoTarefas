import React from "react";

export default function TabBar({ activeTab, onTabChange, counts }) {
    const tabs = [
        { id: "todos", label: "Todos", count: counts.todos },
        { id: "tarefas", label: "Tarefas", count: counts.tarefas },
        { id: "cartoes", label: "Cartões", count: counts.cartoes },
        { id: "sdas", label: "SDAs", count: counts.sdas },
    ];

    return (
        <nav className="tab-bar">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    className={`tab ${activeTab === tab.id ? "active" : ""}`}
                    onClick={() => onTabChange(tab.id)}
                    aria-current={activeTab === tab.id ? "page" : undefined}
                >
                    <span className="tab-label">{tab.label}</span>
                    <span className="tab-count">{tab.count}</span>
                </button>
            ))}
        </nav>
    );
}
