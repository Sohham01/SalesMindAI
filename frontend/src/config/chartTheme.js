export const palette = {
    blue: "#1976d2",
    blueDark: "#1565c0",
    blueLight: "#42a5f5",
    bluePale: "#90caf9",
    purple: "#7b1fa2",
    purpleLight: "#ab47bc",
    teal: "#0288d1",
    tealDark: "#01579b",
    orange: "#ed6c02",
    orangeLight: "#ff9800",
    green: "#2e7d32",
    greenLight: "#4caf50",
    red: "#d32f2f",
    redLight: "#ef5350",
    indigo: "#5c6bc0",
    pink: "#ec407a",
    amber: "#ffa726",
    cyan: "#00acc1",
};

export const stageColors = {
    New: palette.blue,
    Lead: palette.teal,
    Contacted: palette.purple,
    Qualified: palette.indigo,
    Proposal: palette.orange,
    Negotiation: palette.pink,
    Won: palette.green,
    Lost: palette.red,
};

export const chartColors = [
    palette.blue,
    palette.purple,
    palette.teal,
    palette.orange,
    palette.green,
    palette.red,
    palette.indigo,
    palette.cyan,
    palette.amber,
    palette.pink,
];

export const taskColors = {
    Completed: palette.green,
    Pending: palette.blue,
    Overdue: palette.red,
};

export const leadColors = {
    Hot: palette.red,
    Warm: palette.orange,
    Cold: palette.blue,
};

export const funnelColors = [
    "#1565c0",
    "#1976d2",
    "#2196f3",
    "#42a5f5",
    "#64b5f6",
    "#90caf9",
    "#bbdefb",
    "#e3f2fd",
];

export const animationConfig = {
    duration: 1200,
    easing: "ease-out",
};

export const tooltipConfig = {
    cursor: { fill: "rgba(0,0,0,0.04)" },
};

export function makeSvgGradientDef(id, color, opacity = 0.3) {
    return { id, color, opacity };
}

export function GradientDefs() {
    return null;
}

export function GradientBar({ id, color, opacity = 0.25 }) {
    return null;
}
