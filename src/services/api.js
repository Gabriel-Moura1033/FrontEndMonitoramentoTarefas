const API_URL = "https://api.monitor-sda.com.br:3301/api";

export async function login(username, password) {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: username, senha: password }),
  });

  if (!response.ok) throw new Error("Usuário ou senha inválidos");

  return await response.json();
}

export async function fetchStatus(token) {
  const response = await fetch(`${API_URL}/status`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 403) throw new Error("Sessão expirada");

  return await response.json();
}

export async function fetchActiveUsers(token) {
  const response = await fetch(`${API_URL}/usuariosAtivos`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 403) throw new Error("Sessão expirada");

  return await response.json();
}

export async function fetchHistory(clientName, token) {
  const response = await fetch(`${API_URL}/history?cliente=${encodeURIComponent(clientName)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 403) throw new Error("Sessão expirada");

  return await response.json();
}
