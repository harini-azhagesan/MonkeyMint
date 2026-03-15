// ── Chart.js Helpers ──
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

const gridColor = 'rgba(255,255,255,0.05)';
const tickColor = 'rgba(240,238,246,0.4)';
const fontFamily = "'Inter', sans-serif";

const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: 'rgba(30, 25, 60, 0.95)',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            cornerRadius: 12,
            padding: 12,
            titleFont: { family: fontFamily, size: 13, weight: '600' },
            bodyFont: { family: fontFamily, size: 12 },
            titleColor: '#f0eef6',
            bodyColor: 'rgba(240,238,246,0.7)',
            displayColors: true,
            boxPadding: 4,
        },
    },
    scales: {
        x: {
            grid: { color: gridColor, drawBorder: false },
            ticks: { color: tickColor, font: { family: fontFamily, size: 11 } },
            border: { display: false },
        },
        y: {
            grid: { color: gridColor, drawBorder: false },
            ticks: { color: tickColor, font: { family: fontFamily, size: 11 } },
            border: { display: false },
        },
    },
};

export function createLineChart(ctx, labels, datasets, options = {}) {
    return new Chart(ctx, {
        type: 'line',
        data: { labels, datasets },
        options: {
            ...defaultOptions,
            ...options,
            elements: {
                line: { tension: 0.4, borderWidth: 2.5 },
                point: { radius: 4, hoverRadius: 7, borderWidth: 2, backgroundColor: '#0d0a1a' },
            },
            ...(options.scales ? { scales: { ...defaultOptions.scales, ...options.scales } } : {}),
        },
    });
}

export function createBarChart(ctx, labels, data, colors, options = {}) {
    return new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                data,
                backgroundColor: colors || 'rgba(108, 60, 224, 0.6)',
                borderColor: colors ? colors.map(c => c) : 'rgba(108, 60, 224, 1)',
                borderWidth: 1,
                borderRadius: 8,
                borderSkipped: false,
            }],
        },
        options: {
            ...defaultOptions,
            ...options,
        },
    });
}

export function createDoughnutChart(ctx, labels, data, colors, options = {}) {
    return new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{
                data,
                backgroundColor: colors,
                borderColor: '#0d0a1a',
                borderWidth: 3,
                hoverBorderColor: '#1a0a2e',
                hoverOffset: 8,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                ...defaultOptions.plugins,
                ...options.plugins,
            },
        },
    });
}

export function createGradient(ctx, colorStart, colorEnd) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, colorStart);
    gradient.addColorStop(1, colorEnd);
    return gradient;
}

export function destroyChart(chart) {
    if (chart) chart.destroy();
}
