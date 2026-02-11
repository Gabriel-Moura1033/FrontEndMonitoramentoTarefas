import React from "react";

export default function ActiveUsers({ users }) {
    const formatLastLogin = (timestamp) => {
        if (!timestamp) return "Nunca";

        const loginDate = new Date(timestamp);
        const now = new Date();
        const diffMs = now - loginDate;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        //const diffDays = Math.floor(diffMs / 86400000);

        // Relative time
        if (diffMins < 1) return 'Online';
        if (diffMins < 60) return `${diffMins}min atrás`;
        if (diffHours < 24) return `${diffHours}h atrás`;


        // Absolute time
        return loginDate.toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    if (!users || users.length === 0) {
        return (
            <aside className="active-users-sidebar">
                <div className="sidebar-header">
                    <h3>👥 Usuários Ativos</h3>
                </div>
                <div className="sidebar-content">
                    <p className="no-users">Nenhum usuário ativo</p>
                </div>
            </aside>
        );
    }

    return (
        <aside className="active-users-sidebar">
            <div className="sidebar-header">
                <h3>👥 Usuários Ativos</h3>
                <span className="user-count">{users.length}</span>
            </div>
            <div className="sidebar-content">
                <ul className="users-list">
                    {users.map((user, index) => {
                        const loginDate = new Date(user.ULTIMO_LOGIN);
                        const diffMs = new Date() - loginDate;
                        const isOffline = diffMs > 180000;

                        return (
                            <li key={index} className="user-item">
                                <div className="user-info">
                                    <span className="user-name">{user.NOME}</span>
                                    <span className="user-login-time">
                                        {formatLastLogin(user.ULTIMO_LOGIN)}
                                    </span>
                                </div>
                                <div className={`user-status-dot ${isOffline ? 'offline' : ''}`}></div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </aside>
    );
}
