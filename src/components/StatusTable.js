import React, { useState } from "react";
import AvailabilityChart from "./AvailabilityChart";

export default function StatusTable({ status }) {
  const [expandedRows, setExpandedRows] = useState(new Set());

  const toggleRow = (clientName) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(clientName)) {
      newExpanded.delete(clientName);
    } else {
      newExpanded.add(clientName);
    }
    setExpandedRows(newExpanded);
  };


  const getStatusClass = (falhas) => {
    if (falhas === 0) return "status-green";
    if (falhas <= 10) return "status-yellow";
    return "status-red";
  };

  const getStatusClassCosmos = (falhas) => {
    if (falhas === '0') return "status-green";
    return "status-red";
  };

  const getStatusLabel = (falhas) => {
    if (falhas === 0) return "Operacional";
    if (falhas <= 10) return "Instável";
    return "Crítico";
  }

  const formatDateMobile = (dateStr) => {
    if (!dateStr) return "";
    const parts = dateStr.split(',');
    return parts[1] ? parts[1].trim() : dateStr;
  }



  return (
    <>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th className="hide-mobile-text">Status Geral</th>
              <th className="hide-mobile-text">Cosmos Api</th>
              <th className="hide-mobile-text">Último Teste</th>
              <th className="hide-mobile-text">Último Sucesso</th>
              {/* Mobile headers */}
              <th className="show-mobile-only">Status</th>
              <th className="show-mobile-only">API</th>
              <th className="show-mobile-only">Teste</th>
              <th className="show-mobile-only">Sucesso</th>
            </tr>
          </thead>
          <tbody>
            {status.map((cliente, index) => {
              const isClickable = cliente.falhas > 0 && (cliente.cliente.includes("Tarefas") || cliente.cliente.includes("Cartoes"));
              const isExpanded = expandedRows.has(cliente.cliente);
              const token = localStorage.getItem("token");

              return (
                <React.Fragment key={index}>
                  <tr className={`row-${getStatusClass(cliente.falhas)}`}>
                    <td
                      className={isClickable ? "clickable-client" : ""}
                      style={{
                        fontWeight: "600",
                        color: "#fff",
                        cursor: "pointer",
                        position: "relative",
                      }}
                      onClick={() => toggleRow(cliente.cliente)}
                    >
                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px"
                      }}>
                        <span style={{
                          fontSize: "0.85rem",
                          transition: "transform 0.3s",
                          transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)",
                          display: "inline-block"
                        }}>
                          ▶
                        </span>
                        {cliente.cliente}
                      </span>
                    </td>

                    {/* Status Geral */}
                    <td>
                      <div className={`status-pill ${getStatusClass(cliente.falhas)}`}>
                        <span className="status-indicator" />
                        <span className="status-text">{getStatusLabel(cliente.falhas)}</span>
                      </div>
                    </td>

                    {/* Status Cosmos */}
                    <td>
                      <div className={`status-pill ${getStatusClassCosmos(cliente.FALHA_COSMOS)}`}>
                        <span className="status-indicator" />
                        <span className="status-text">{cliente.FALHA_COSMOS === '0' ? "Normal" : "Erro"}</span>
                      </div>
                    </td>

                    <td style={{ fontFamily: "monospace", opacity: 0.8 }}>
                      <span className="hide-mobile">{cliente.ultimoTeste}</span>
                      <span className="show-mobile-only mobile-time">{formatDateMobile(cliente.ultimoTeste)}</span>
                    </td>
                    <td style={{ fontFamily: "monospace", opacity: 0.8 }}>
                      <span className="hide-mobile">{cliente.ultimoSucesso}</span>
                      <span className="show-mobile-only mobile-time">{formatDateMobile(cliente.ultimoSucesso)}</span>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="expanded-row">
                      <td colSpan="5" style={{ padding: 0, background: "transparent" }}>
                        <AvailabilityChart
                          clientName={cliente.cliente}
                          token={token}
                          customAction={cliente.customAction}
                          hasErrors={cliente.falhas > 0}
                        />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
