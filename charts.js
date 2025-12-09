// SVG Charts Module

const CHART_CONFIG = {
  padding: 40,
  axisWidth: 2,
  tickSize: 5,
  font: "12px Arial",
  colors: {
    axis: "#333",
    grid: "#ddd",
    line: "#667eea",
    fill: "rgba(102, 126, 234, 0.2)",
    pass: "#48bb78",
    fail: "#f56565",
  },
};

/**
 * Create SVG element with specified dimensions
 */
function createSVG(width, height) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  return svg;
}

/**
 * Add text to SVG
 */
function addText(svg, x, y, text, options = {}) {
  const textEl = document.createElementNS("http://www.w3.org/2000/svg", "text");
  textEl.setAttribute("x", x);
  textEl.setAttribute("y", y);
  textEl.setAttribute("font-family", "Arial, sans-serif");
  textEl.setAttribute("font-size", options.fontSize || "12px");
  textEl.setAttribute("fill", options.fill || "#333");
  textEl.setAttribute("text-anchor", options.anchor || "start");
  textEl.textContent = text;
  svg.appendChild(textEl);
  return textEl;
}

/**
 * Add line to SVG
 */
function addLine(svg, x1, y1, x2, y2, options = {}) {
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", x1);
  line.setAttribute("y1", y1);
  line.setAttribute("x2", x2);
  line.setAttribute("y2", y2);
  line.setAttribute("stroke", options.stroke || "#999");
  line.setAttribute("stroke-width", options.width || 1);
  if (options.dasharray) {
    line.setAttribute("stroke-dasharray", options.dasharray);
  }
  svg.appendChild(line);
  return line;
}

/**
 * Add circle to SVG
 */
function addCircle(svg, cx, cy, r, options = {}) {
  const circle = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "circle"
  );
  circle.setAttribute("cx", cx);
  circle.setAttribute("cy", cy);
  circle.setAttribute("r", r);
  circle.setAttribute("fill", options.fill || "#667eea");
  circle.setAttribute("stroke", options.stroke || "none");
  svg.appendChild(circle);
  return circle;
}

/**
 * Add rectangle (for bar charts)
 */
function addRect(svg, x, y, width, height, options = {}) {
  const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  rect.setAttribute("x", x);
  rect.setAttribute("y", y);
  rect.setAttribute("width", width);
  rect.setAttribute("height", height);
  rect.setAttribute("fill", options.fill || "#667eea");
  rect.setAttribute("stroke", options.stroke || "none");
  rect.setAttribute("rx", options.rx || 0);
  svg.appendChild(rect);
  return rect;
}

/**
 * Format large numbers
 */
function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}

/**
 * Format date for display
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/**
 * Draw XP Progress Chart (Smooth Line Chart)
 */
function drawXPChart(containerId, transactions) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const width = container.clientWidth || 650;
  const height = 400;
  const padding = { top: 47, right: 10, bottom: 73, left: 47 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Group transactions by date and accumulate XP
  const xpByDate = {};
  let cumulativeXP = 0;

  transactions.forEach((tx) => {
    const date = new Date(tx.createdAt).toLocaleDateString();
    if (!xpByDate[date]) {
      xpByDate[date] = 0;
    }
    xpByDate[date] += tx.amount;
    cumulativeXP += tx.amount;
  });

  const dates = Object.keys(xpByDate).sort();
  const xpValues = [];
  let runningTotal = 0;
  dates.forEach((date) => {
    runningTotal += xpByDate[date];
    xpValues.push(runningTotal);
  });

  if (dates.length === 0) {
    container.innerHTML = "<p>No XP data available</p>";
    return;
  }

  const svg = createSVG(width, height);
  svg.setAttribute("style", "font-family: Roboto; font-size: 12px;");

  // Background
  addRect(svg, 0, 0, width, height, { fill: "#ffffff" });

  // Chart background area
  addRect(svg, padding.left, padding.top, chartWidth, chartHeight, {
    fill: "none",
    stroke: "none",
  });

  const maxXP = Math.max(...xpValues);
  const minXP = 0;

  // Draw horizontal grid lines and Y-axis labels
  const ySteps = 5;
  for (let i = 0; i <= ySteps; i++) {
    const y = padding.top + (chartHeight / ySteps) * i;
    const value = maxXP - (maxXP / ySteps) * i;

    // Grid line
    addLine(svg, padding.left, y, width - padding.right, y, {
      stroke: "#e6e6e6",
      width: 1,
    });

    // Y-axis label
    addText(svg, padding.left - 10, y + 4, formatNumber(value), {
      fontSize: "11px",
      anchor: "end",
      fill: "#666",
    });
  }

  // Draw vertical grid lines
  const xSteps = Math.min(dates.length, 6);
  for (let i = 0; i < xSteps; i++) {
    const x = padding.left + (chartWidth / xSteps) * i;
    addLine(svg, x, padding.top, x, height - padding.bottom, {
      stroke: "#999",
      width: 1,
    });
  }

  // Draw axes
  addLine(
    svg,
    padding.left,
    height - padding.bottom,
    width - padding.right,
    height - padding.bottom,
    {
      stroke: "#ccd6eb",
      width: 1,
    }
  );

  addLine(
    svg,
    padding.left,
    padding.top,
    padding.left,
    height - padding.bottom,
    {
      stroke: "none",
      width: 0,
    }
  );

  // Calculate points for line chart
  const points = [];
  dates.forEach((date, index) => {
    const x = padding.left + (chartWidth / (dates.length - 1 || 1)) * index;
    const normalizedValue = (xpValues[index] - minXP) / (maxXP - minXP);
    const y = padding.top + chartHeight - normalizedValue * chartHeight;
    points.push({ x, y, date, value: xpValues[index] });
  });

  // Draw smooth curve path using cubic Bezier
  if (points.length > 1) {
    let pathData = `M ${points[0].x} ${points[0].y}`;

    for (let i = 1; i < points.length; i++) {
      const p0 = points[i - 1];
      const p1 = points[i];
      const controlX1 = p0.x + (p1.x - p0.x) / 3;
      const controlX2 = p0.x + ((p1.x - p0.x) * 2) / 3;

      pathData += ` C ${controlX1} ${p0.y} ${controlX2} ${p1.y} ${p1.x} ${p1.y}`;
    }

    // Draw line
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", pathData);
    path.setAttribute("stroke", "#6f58e9");
    path.setAttribute("stroke-width", "2");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke-linejoin", "round");
    path.setAttribute("stroke-linecap", "round");
    svg.appendChild(path);

    // Draw data points
    points.forEach((point) => {
      const circle = addCircle(svg, point.x, point.y, 4, {
        fill: "#6f58e9",
      });
      circle.setAttribute("role", "img");
      circle.setAttribute("aria-label", `${formatNumber(point.value)}`);
      circle.style.outline = "none";
    });
  }

  // Draw X-axis labels
  const labelStep = Math.ceil(dates.length / 6);
  dates.forEach((date, index) => {
    if (index % labelStep === 0 || index === dates.length - 1) {
      const x = padding.left + (chartWidth / (dates.length - 1 || 1)) * index;
      addText(svg, x, height - padding.bottom + 25, `Category ${index + 1}`, {
        fontSize: "11px",
        anchor: "middle",
        fill: "#666",
      });
    }
  });

  // Title
  addText(svg, width / 2, 24, "Chart title", {
    fontSize: "18px",
    anchor: "middle",
    fill: "#333",
  });

  // Legend
  const legendX = width / 2 - 35;
  const legendY = height - 50;
  addLine(svg, legendX, legendY + 11, legendX + 16, legendY + 11, {
    stroke: "#6f58e9",
    width: 2,
  });
  addCircle(svg, legendX + 8, legendY + 15, 4, { fill: "#6f58e9" });
  addText(svg, legendX + 21, legendY + 15, "Item 1", {
    fontSize: "12px",
    anchor: "start",
    fill: "#333",
  });

  container.innerHTML = "";
  container.appendChild(svg);
}

/**
 * Draw Pass/Fail Ratio Chart (Pie Chart)
 */
/**
 * Draw Audit Ratio Chart (Pie Chart)
 */
function drawPassFailChart(containerId, results) {
  const container = document.getElementById(containerId);
  if (!container) return;

  // For now, use placeholder data until we pass audit data
  // In reality, this should come from getAuditRatio() response
  let auditUp = 786231.0;
  let auditDown = 842235.67;

  // Try to get actual data from results if it contains audit information
  if (
    results &&
    results.audit_up !== undefined &&
    results.audit_down !== undefined
  ) {
    auditUp = results.audit_up;
    auditDown = results.audit_down;
  }

  const width = 650;
  const height = 400;
  const padding = { top: 47, right: 10, bottom: 73, left: 10 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const centerX = padding.left + chartWidth / 2;
  const centerY = padding.top + chartHeight / 2;
  const radius = 114;

  const total = auditUp + auditDown;
  const auditUpPercentage = (auditUp / total) * 100;
  const auditDownPercentage = (auditDown / total) * 100;

  const svg = createSVG(width, height);
  svg.setAttribute("style", "font-family: Roboto; font-size: 12px;");

  // Background
  addRect(svg, 0, 0, width, height, { fill: "#ffffff" });

  // Chart area background
  addRect(svg, padding.left, padding.top, chartWidth, chartHeight, {
    fill: "none",
  });

  // Calculate angles for pie slices
  const auditUpAngle = (auditUpPercentage / 100) * 2 * Math.PI;
  const auditDownAngle = (auditDownPercentage / 100) * 2 * Math.PI;

  // Audit Up slice (green) - #94d13d
  const auditUpEndX = centerX + radius * Math.cos(auditUpAngle - Math.PI / 2);
  const auditUpEndY = centerY + radius * Math.sin(auditUpAngle - Math.PI / 2);
  const auditUpLargeArc = auditUpAngle > Math.PI ? 1 : 0;

  const auditUpPath = `M ${centerX} ${centerY}
        L ${centerX} ${centerY - radius}
        A ${radius} ${radius} 0 ${auditUpLargeArc} 1 ${auditUpEndX} ${auditUpEndY}
        Z`;

  const auditUpSlice = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path"
  );
  auditUpSlice.setAttribute("d", auditUpPath);
  auditUpSlice.setAttribute("fill", "rgb(148, 209, 61)");
  auditUpSlice.setAttribute("stroke", "#ffffff");
  auditUpSlice.setAttribute("stroke-width", "1");
  auditUpSlice.setAttribute("stroke-linejoin", "round");
  auditUpSlice.setAttribute("role", "img");
  auditUpSlice.setAttribute(
    "aria-label",
    `Audit Up, ${auditUpPercentage.toFixed(0)}`
  );
  auditUpSlice.style.cursor = "pointer";
  auditUpSlice.style.outline = "none";
  auditUpSlice.setAttribute("tabindex", "-1");
  svg.appendChild(auditUpSlice);

  // Audit Down slice (purple) - #6f58e9
  const auditDownStartX = auditUpEndX;
  const auditDownStartY = auditUpEndY;
  const auditDownEndX = centerX + radius * Math.cos(2 * Math.PI - Math.PI / 2);
  const auditDownEndY = centerY + radius * Math.sin(2 * Math.PI - Math.PI / 2);

  const auditDownPath = `M ${centerX} ${centerY}
        L ${auditDownStartX} ${auditDownStartY}
        A ${radius} ${radius} 0 ${
    auditDownAngle > Math.PI ? 1 : 0
  } 1 ${auditDownEndX} ${auditDownEndY}
        Z`;

  const auditDownSlice = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path"
  );
  auditDownSlice.setAttribute("d", auditDownPath);
  auditDownSlice.setAttribute("fill", "rgb(111, 88, 233)");
  auditDownSlice.setAttribute("stroke", "#ffffff");
  auditDownSlice.setAttribute("stroke-width", "1");
  auditDownSlice.setAttribute("stroke-linejoin", "round");
  auditDownSlice.setAttribute("role", "img");
  auditDownSlice.setAttribute(
    "aria-label",
    `Audit Down, ${auditDownPercentage.toFixed(0)}`
  );
  auditDownSlice.style.cursor = "pointer";
  auditDownSlice.style.outline = "none";
  auditDownSlice.setAttribute("tabindex", "-1");
  svg.appendChild(auditDownSlice);

  // Title
  addText(svg, width / 2, 24, "Chart title", {
    fontSize: "18px",
    anchor: "middle",
    fill: "#333",
  });

  // Legend - Item 1 (Audit Up)
  const legendY = height - 50;
  const legend1X = width / 2 - 75;

  const legend1Rect = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "rect"
  );
  legend1Rect.setAttribute("x", legend1X);
  legend1Rect.setAttribute("y", legendY);
  legend1Rect.setAttribute("width", 12);
  legend1Rect.setAttribute("height", 12);
  legend1Rect.setAttribute("fill", "#94d13d");
  legend1Rect.setAttribute("rx", 6);
  legend1Rect.setAttribute("ry", 6);
  svg.appendChild(legend1Rect);

  addText(svg, legend1X + 21, legendY + 11, "Item 1", {
    fontSize: "12px",
    anchor: "start",
    fill: "#333",
  });

  // Legend - Item 2 (Audit Down)
  const legend2X = legend1X + 85;

  const legend2Rect = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "rect"
  );
  legend2Rect.setAttribute("x", legend2X);
  legend2Rect.setAttribute("y", legendY);
  legend2Rect.setAttribute("width", 12);
  legend2Rect.setAttribute("height", 12);
  legend2Rect.setAttribute("fill", "#6f58e9");
  legend2Rect.setAttribute("rx", 6);
  legend2Rect.setAttribute("ry", 6);
  svg.appendChild(legend2Rect);

  addText(svg, legend2X + 21, legendY + 11, "Item 2", {
    fontSize: "12px",
    anchor: "start",
    fill: "#333",
  });

  container.innerHTML = "";
  container.appendChild(svg);
}
