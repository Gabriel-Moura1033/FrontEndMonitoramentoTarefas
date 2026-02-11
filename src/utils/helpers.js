/**
 * Utility helper functions for the monitoring application
 */

/**
 * Get CSS class based on API latency
 * @param {number} ms - Response time in milliseconds
 * @returns {string} CSS class name
 */
export function getLatencyClass(ms) {
    if (!ms) return "";
    if (ms < 100) return "status-green";
    if (ms < 150) return "status-yellow";
    return "status-red";
}

/**
 * Filter clients based on active tab
 * @param {Array} clients - Array of client objects
 * @param {string} tab - Active tab name (todos, tarefas, cartoes, sdas)
 * @returns {Array} Filtered array of clients
 */
export function filterClients(clients, tab) {
    if (!clients) return [];

    switch (tab) {
        case "tarefas":
            return clients.filter(client => client.cliente.includes("Tarefas"));
        case "cartoes":
            return clients.filter(client => client.cliente.includes("Cartoes"));
        case "sdas":
            return clients.filter(client =>
                !client.cliente.includes("Tarefas") && !client.cliente.includes("Cartoes")
            );
        case "todos":
        default:
            return clients;
    }
}

/**
 * Get count of clients by category
 * @param {Array} clients - Array of client objects
 * @returns {Object} Object with counts for each category
 */
export function getClientCounts(clients) {
    if (!clients) return { todos: 0, tarefas: 0, cartoes: 0, sdas: 0 };

    return {
        todos: clients.length,
        tarefas: clients.filter(c => c.cliente.includes("Tarefas")).length,
        cartoes: clients.filter(c => c.cliente.includes("Cartoes")).length,
        sdas: clients.filter(c =>
            !c.cliente.includes("Tarefas") && !c.cliente.includes("Cartoes")
        ).length,
    };
}
