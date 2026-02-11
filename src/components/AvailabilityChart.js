import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { fetchHistory } from "../services/api";

const MINUTES_IN_DAY = 1440;
const BUCKET_SIZE = 30;
const BUCKET_COUNT = MINUTES_IN_DAY / BUCKET_SIZE;

const AvailabilityScore = React.memo(({ percentage }) => {
    const getColor = (p) => {
        if (p >= 99) return '#4ade80';
        if (p >= 95) return '#fbbf24';
        return '#ef4444';
    };

    const color = getColor(parseFloat(percentage));

    return (
        <div className="availability-score">
            <div className="score-value" style={{ color }}>
                {percentage}%
            </div>
            <div className="score-label">Disponibilidade (24h)</div>
        </div>
    );
});

AvailabilityScore.displayName = 'AvailabilityScore';

// Helper to aggregate minute data into buckets
const aggregateBuckets = (minuteData) => {
    const buckets = [];
    for (let i = 0; i < BUCKET_COUNT; i++) {
        let errorCount = 0;
        const start = i * BUCKET_SIZE;
        const end = start + BUCKET_SIZE;

        for (let j = start; j < end; j++) {
            if (minuteData[j]) errorCount++;
        }

        // Calculate availability (0 to 1)
        // If 0 errors, 1. If all errors, 0.
        const availability = 1 - (errorCount / BUCKET_SIZE);
        buckets.push(availability);
    }
    return buckets;
};

// SVG Area Chart Component
const AreaChart = React.memo(({ minuteData, onHover }) => {
    const [dimensions, setDimensions] = useState({ width: 0, height: 120 });
    const containerRef = useRef(null);

    // Prepare data
    const data = useMemo(() => aggregateBuckets(minuteData), [minuteData]);

    useEffect(() => {
        const updateDimensions = () => {
            if (containerRef.current) {
                setDimensions({
                    width: containerRef.current.offsetWidth,
                    height: containerRef.current.offsetHeight || 120
                });
            }
        };

        const observer = new ResizeObserver(updateDimensions);
        if (containerRef.current) observer.observe(containerRef.current);

        updateDimensions();
        return () => observer.disconnect();
    }, []);

    // Generate Path
    const pathData = useMemo(() => {
        if (dimensions.width === 0) return "";

        const w = dimensions.width;
        const h = dimensions.height;
        const step = w / (BUCKET_COUNT - 1);

        let d = `M 0 ${h}`;

        data.forEach((val, i) => {
            const x = i * step;
            const y = (1 - val) * h;
            d += ` L ${x} ${y}`;
        });

        d += ` L ${w} ${h} Z`;
        return d;

    }, [data, dimensions]);

    // Generate Stroke Path (Line on top)
    const strokeData = useMemo(() => {
        if (dimensions.width === 0) return "";
        const w = dimensions.width;
        const h = dimensions.height;
        const step = w / (BUCKET_COUNT - 1);

        let d = "";
        d += "M 0 " + h;
        data.forEach((val, i) => {
            const x = i * step;
            const y = (1 - val) * h;
            d += `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
        });
        return d;
    }, [data, dimensions]);


    const handleMouseMove = useCallback((e) => {
        if (!dimensions.width) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;

        // Find bucket index
        const step = dimensions.width / (BUCKET_COUNT - 1);
        const index = Math.round(x / step);

        if (index >= 0 && index < BUCKET_COUNT) {
            onHover(index, x);
        }
    }, [dimensions, onHover]);

    return (
        <div
            ref={containerRef}
            className="area-chart-container"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => onHover(null)}
        >
            <svg width="100%" height="100%" preserveAspectRatio="none" className="area-chart-svg">
                <defs>
                    <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4ade80" stopOpacity="0.5" />
                        <stop offset="50%" stopColor="#4ade80" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#4ade80" stopOpacity="0.05" />
                    </linearGradient>
                    <linearGradient id="strokeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#22d3ee" />
                        <stop offset="50%" stopColor="#4ade80" />
                        <stop offset="100%" stopColor="#22d3ee" />
                    </linearGradient>
                </defs>

                {/* Grid Lines (Optional) */}
                <line x1="0" y1={dimensions.height} x2={dimensions.width} y2={dimensions.height} stroke="rgba(255,255,255,0.1)" />

                {/* Fill Area */}
                <path
                    d={pathData}
                    fill="url(#areaGradient)"
                    className="area-path"
                />

                {/* Stroke Line */}
                <path
                    d={strokeData}
                    fill="none"
                    stroke="url(#strokeGradient)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="stroke-path"
                />
            </svg>
        </div>
    );
});

AreaChart.displayName = 'AreaChart';

// Hourly Histogram Component
const HourlyHistogram = React.memo(({ minuteData }) => {
    const hourlyErrors = useMemo(() => {
        const hours = new Array(24).fill(0);
        minuteData.forEach((hasError, minute) => {
            if (hasError) {
                const hour = Math.floor(minute / 60);
                hours[hour]++;
            }
        });
        return hours;
    }, [minuteData]);

    const maxErrors = Math.max(...hourlyErrors, 1);

    return (
        <div className="histogram-compact">
            <div className="histogram-bars-area">
                {hourlyErrors.map((count, hour) => {
                    const height = count > 0 ? Math.max((count / maxErrors) * 100, 10) : 0;
                    return (
                        <div
                            key={hour}
                            className="h-bar-col"
                            title={`${hour}h: ${count} erros`}
                        >
                            <div
                                className={`h-bar ${count > 0 ? 'active' : ''}`}
                                style={{ height: `${height}%` }}
                            />
                        </div>
                    );
                })}
            </div>
            <div className="histogram-caption">Tendência de Falhas (24h)</div>
        </div>
    );
});

HourlyHistogram.displayName = 'HourlyHistogram';

function AvailabilityChart({ clientName, token, customAction, hasErrors }) {
    const [history, setHistory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [hoveredBucket, setHoveredBucket] = useState(null);
    const [tooltipPosition, setTooltipPosition] = useState(0);

    useEffect(() => {
        const loadHistory = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await fetchHistory(clientName, token);
                setHistory(data);
            } catch (err) {
                console.error("Erro ao buscar histórico:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadHistory();
    }, [clientName, token]);

    const minuteData = useMemo(() => {
        const minuteMap = new Array(MINUTES_IN_DAY).fill(false);
        if (!history || history.message === "Nenhum erro encontrado") return minuteMap;

        const now = new Date();
        const startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);

        history.forEach((timestamp) => {
            if (!timestamp || typeof timestamp !== 'string') return;
            const [datePart, timePart] = timestamp.split(" ");
            if (!datePart || !timePart) return;
            const [year, month, day] = datePart.split("-");
            const [hours, minutes] = timePart.split(":");
            const errorDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), parseInt(hours), parseInt(minutes));

            const minutesSinceStart = Math.floor((errorDate - startTime) / (1000 * 60));
            if (minutesSinceStart >= 0 && minutesSinceStart < MINUTES_IN_DAY) {
                minuteMap[minutesSinceStart] = true;
            }
        });
        return minuteMap;
    }, [history]);

    const { errorCount, availabilityPercentage } = useMemo(() => {
        const count = minuteData.filter(Boolean).length;
        const percentage = ((MINUTES_IN_DAY - count) / MINUTES_IN_DAY * 100).toFixed(2);
        return { errorCount: count, availabilityPercentage: percentage };
    }, [minuteData]);

    const errorTasks = useMemo(() => {
        const isTaskClient = clientName.includes("Tarefas") || clientName.includes("Cartoes");
        return customAction && hasErrors && isTaskClient ? customAction.split(', ') : [];
    }, [clientName, customAction, hasErrors]);

    // Bucket Tooltip Info
    const getBucketInfo = useCallback((index) => {
        const now = new Date();
        const startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);

        // Bucket start time
        const bucketStart = new Date(startTime.getTime() + (index * BUCKET_SIZE) * 60 * 1000);
        const bucketEnd = new Date(bucketStart.getTime() + BUCKET_SIZE * 60 * 1000);

        // Calculate availability in this bucket
        let errors = 0;
        const startMin = index * BUCKET_SIZE;
        const endMin = Math.min(startMin + BUCKET_SIZE, MINUTES_IN_DAY);

        for (let i = startMin; i < endMin; i++) {
            if (minuteData[i]) errors++;
        }

        // Fix for potential division by zero or slightly off counts
        const count = endMin - startMin;
        const avail = count > 0 ? ((1 - errors / count) * 100).toFixed(1) : "100.0";

        return {
            time: `${bucketStart.toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' })} - ${bucketEnd.toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' })}`,
            availability: avail,
            errors
        };
    }, [minuteData]);

    const handleHover = useCallback((index, x) => {
        setHoveredBucket(index);
        if (x !== undefined) setTooltipPosition(x);
    }, []);

    if (loading) return <div className="ac-loading">Carregando dados...</div>;
    if (error) return <div className="ac-error">⚠️ {error}</div>;

    const hasAnyErrors = errorCount > 0;

    return (
        <div className="ac-container">
            {/* Header Row */}
            <header className="ac-header">
                <div className="ac-title-section">
                    <h4>Monitoramento 24h</h4>
                    <div className="ac-legends">
                        <span className="legend-dot ok"></span> Estável
                        <span className="legend-dot err"></span> Instável
                    </div>
                </div>

                {/* Text Score Only */}
                <div className="ac-header-stats">
                    <AvailabilityScore percentage={parseFloat(availabilityPercentage)} />
                </div>
            </header>

            {/* Main Viz Row - Area Chart */}
            <div className="ac-viz-row">
                <div className="ac-chart-wrapper area-chart-wrapper">
                    <AreaChart minuteData={minuteData} onHover={handleHover} />

                    {/* Time labels below chart */}
                    <div className="ac-time-labels">
                        <span>24h atrás</span>
                        <span>12h</span>
                        <span>Agora</span>
                    </div>

                    {hoveredBucket !== null && (
                        <div className="ac-tooltip" style={{ left: Math.min(Math.max(tooltipPosition, 80), window.innerWidth - 80) + 'px' }}>
                            <span className="ac-tooltip-time">{getBucketInfo(hoveredBucket).time}</span>
                            <span className={`ac-status-pill ${getBucketInfo(hoveredBucket).errors > 0 ? 'down' : 'up'}`}>
                                {getBucketInfo(hoveredBucket).availability}% Disp.
                            </span>
                            {getBucketInfo(hoveredBucket).errors > 0 && (
                                <span className="ac-tooltip-error-count">
                                    {getBucketInfo(hoveredBucket).errors} min com erro
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Stats Grid Row */}
            <div className="ac-stats-grid">
                {/* Card 1: Total Errors */}
                <div className="ac-stat-card">
                    <span className="stat-label">📊 Total de Falhas</span>
                    <span className="stat-value error-text">{errorCount}</span>
                </div>

                {/* Card 2: Downtime */}
                <div className="ac-stat-card">
                    <span className="stat-label">⏱️ Tempo Indisponível</span>
                    <span className="stat-value">
                        {Math.floor(errorCount / 60)}h {errorCount % 60}m
                    </span>
                </div>

                {/* Card 3: Trend (Visible if errors exist) */}
                <div className={`ac-stat-card wide ${!hasAnyErrors ? 'hidden' : ''}`}>
                    <HourlyHistogram minuteData={minuteData} />
                </div>
            </div>

            {/* Footer: Task Errors */}
            {errorTasks.length > 0 && (
                <div className="ac-footer-tasks">
                    <h5>Falhas Identificadas</h5>
                    <div className="error-chips">
                        {errorTasks.map((t, i) => (
                            <span key={i} className="error-chip">⚠️ {t}</span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default React.memo(AvailabilityChart);
