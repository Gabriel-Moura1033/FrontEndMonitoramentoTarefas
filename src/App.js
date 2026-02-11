import { useState, useEffect, useCallback } from "react";
import LoginForm from "./components/LoginForm";
import StatusTable from "./components/StatusTable";
import LogoutButton from "./components/LogoutButton";
import TabBar from "./components/TabBar";
import ActiveUsers from "./components/ActiveUsers";
import { login, fetchStatus, fetchActiveUsers } from "./services/api";
import { getLatencyClass, filterClients, getClientCounts } from "./utils/helpers";
import "./styles.css";
import ParticlesBackground from "./components/ParticlesBackground";
import TiltContainer from "./components/TiltContainer";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [userEmail, setUserEmail] = useState(localStorage.getItem("userEmail") || "");
  const [status, setStatus] = useState(null);
  const [activeUsers, setActiveUsers] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [responseTime, setResponseTime] = useState(null);
  const [activeTab, setActiveTab] = useState("todos");

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    setToken("");
    setUserEmail("");
    setStatus(null);
    setActiveUsers(null);
    setResponseTime(null);
  }, []);

  const getStatus = useCallback(async () => {
    const MIN_LOADING_TIME = 500;
    const startTime = Date.now();

    try {
      if (token) setIsUpdating(true);
      const apiStartTime = performance.now();
      const data = await fetchStatus(token);
      const apiEndTime = performance.now();
      const responseTime = Math.round((apiEndTime - apiStartTime) * 10) / 10;
      setResponseTime(responseTime);

      setStatus(data);
    } catch (error) {
      console.error("Erro ao buscar status:", error);
      if (error.message === "Sessão expirada") {
        handleLogout();
        alert("Sessão expirada. Faça login novamente.");
      }
    } finally {
      const elapsedTime = Date.now() - startTime;
      const remainingTime = MIN_LOADING_TIME - elapsedTime;

      if (remainingTime > 0) {
        setTimeout(() => setIsUpdating(false), remainingTime);
      } else {
        setIsUpdating(false);
      }
    }
  }, [token, handleLogout]);

  useEffect(() => {
    if (token) {
      getStatus();
      const interval = setInterval(getStatus, 500);
      return () => clearInterval(interval);
    }
  }, [token, getStatus]);

  useEffect(() => {
    const getActiveUsers = async () => {
      if (!token || userEmail !== "gabriel@gabriel.com") return;

      try {
        const users = await fetchActiveUsers(token);
        setActiveUsers(users);
      } catch (error) {
        console.error("Erro ao buscar usuários ativos:", error);
        if (error.message === "Sessão expirada") {
          handleLogout();
        }
      }
    };

    if (token && userEmail === "gabriel@gabriel.com") {
      getActiveUsers();
      const interval = setInterval(getActiveUsers, 500);
      return () => clearInterval(interval);
    }
  }, [token, userEmail, handleLogout]);

  const handleLogin = async (username, password) => {
    try {
      const data = await login(username, password);
      localStorage.setItem("token", data.token);
      localStorage.setItem("userEmail", username);
      setToken(data.token);
      setUserEmail(username);
    } catch (error) {
      alert(error.message);
    }
  };

  const filteredStatus = filterClients(status, activeTab);
  const clientCounts = getClientCounts(status);

  const criticalFailures = status ? status.filter(
    c => (c.cliente.includes("Cartoes") || c.cliente.includes("Tarefas")) && c.falhas > 0
  ).length : 0;

  return (
    <>
      <ParticlesBackground latency={responseTime} />
      <div className={`app-wrapper ${userEmail === "gabriel@gabriel.com" ? "with-sidebar" : ""}`}>
        <div className="container">
          <div className="header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <h1>Monitoramentos</h1>
              {responseTime !== null && (
                <div className={`status-pill ${getLatencyClass(responseTime)}`} style={{ padding: '4px 10px', fontSize: '0.8rem' }}>
                  <span className="status-indicator" />
                  <span className="status-text">{responseTime}ms</span>
                </div>
              )}
              {criticalFailures > 0 && (
                <div
                  className="notification-badge"
                  onClick={() => setActiveTab("todos")}
                  title={`${criticalFailures} Monitoramento(s) crítico(s) com falhas`}
                >
                  <span className="notification-icon">⚠️</span>
                  <span className="notification-count">{criticalFailures}</span>
                </div>
              )}
              {isUpdating && (
                <div className="pulse-container" title="Atualizando...">
                  <div className="pulse-ring"></div>
                  <div className="pulse-dot"></div>
                </div>
              )}
            </div>

            {token && (
              <div className="header-buttons">
                <LogoutButton onLogout={handleLogout} />
              </div>
            )}
          </div>

          {!token ? (
            <TiltContainer>
              <LoginForm onLogin={handleLogin} />
            </TiltContainer>
          ) : (
            <div style={{ width: '100%' }}>
              {status ? (
                <>
                  <TabBar
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    counts={clientCounts}
                  />
                  <StatusTable status={filteredStatus} />
                </>
              ) : (
                <p style={{ textAlign: "center", fontStyle: "italic", opacity: 0.6 }}>Carregando dados...</p>
              )}
            </div>
          )}
        </div>

        {userEmail === "gabriel@gabriel.com" && token && (
          <ActiveUsers users={activeUsers} />
        )}
      </div>
    </>
  );
}
