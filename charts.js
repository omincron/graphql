// SVG Charts Module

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
      addText(svg, x, height - padding.bottom + 25, date, {
        fontSize: "11px",
        anchor: "middle",
        fill: "#666",
      });
    }
  });

  // Title
  addText(svg, width / 2, 24, "XP Progress Over Time", {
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
  addText(svg, legendX + 21, legendY + 15, "XP", {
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
 * Draw audit ratio as a gauge/percentage chart
 */
function drawAuditRatioChart(containerId, auditRatio) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const width = 300;
  const height = 300;
  const svg = createSVG(width, height);

  const centerX = width / 2;
  const centerY = height / 2 - 10;
  const radius = 80;

  // Draw the gauge background (gray arc)
  const startAngle = Math.PI; // 180 degrees
  const endAngle = 2 * Math.PI; // 360 degrees

  // Draw background arc
  const bgPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const bgPathData = describeArc(
    centerX,
    centerY,
    radius,
    startAngle,
    endAngle
  );
  bgPath.setAttribute("d", bgPathData);
  bgPath.setAttribute("stroke", "#e0e0e0");
  bgPath.setAttribute("stroke-width", "15");
  bgPath.setAttribute("fill", "none");
  bgPath.setAttribute("stroke-linecap", "round");
  svg.appendChild(bgPath);

  // Draw audit ratio arc (green)
  const ratioEndAngle = startAngle + (auditRatio / 1) * (endAngle - startAngle);
  const ratioPath = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path"
  );
  const ratioPathData = describeArc(
    centerX,
    centerY,
    radius,
    startAngle,
    ratioEndAngle
  );
  ratioPath.setAttribute("d", ratioPathData);
  ratioPath.setAttribute("stroke", "#48bb78");
  ratioPath.setAttribute("stroke-width", "15");
  ratioPath.setAttribute("fill", "none");
  ratioPath.setAttribute("stroke-linecap", "round");
  svg.appendChild(ratioPath);

  // Add percentage text
  addText(svg, centerX, centerY, `${auditRatio.toFixed(2)}`, {
    fontSize: "36px",
    anchor: "middle",
    fill: "#333",
    fontWeight: "bold",
  });

  // Add label
  addText(svg, centerX, centerY + 50, "Audit Ratio", {
    fontSize: "14px",
    anchor: "middle",
    fill: "#666",
  });

  container.innerHTML = "";
  container.appendChild(svg);
}

/**
 * Helper function to describe arc path for SVG
 */
function describeArc(x, y, radius, startAngle, endAngle) {
  const startX = x + radius * Math.cos(startAngle);
  const startY = y + radius * Math.sin(startAngle);
  const endX = x + radius * Math.cos(endAngle);
  const endY = y + radius * Math.sin(endAngle);

  const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

  return [
    "M",
    startX,
    startY,
    "A",
    radius,
    radius,
    0,
    largeArcFlag,
    1,
    endX,
    endY,
  ].join(" ");
}

/**
 * Draw skills bar chart
 */
function drawSkillsChart(containerId, skillsData) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const width = 650;
  const height = 400;
  const svg = createSVG(width, height);

  // Chart dimensions
  const margin = { top: 60, right: 20, bottom: 60, left: 80 };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;

  // Get top 5 skills
  const skillsMap = {};
  skillsData.forEach((skill) => {
    if (!skillsMap[skill.skillName]) {
      skillsMap[skill.skillName] = 0;
    }
    skillsMap[skill.skillName] += skill.skillLevel;
  });

  const topSkills = Object.entries(skillsMap)
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  if (topSkills.length === 0) return;

  // Find max value for scaling
  const maxValue = Math.max(...topSkills.map((s) => s.total));
  const scale = chartHeight / maxValue;

  // Draw background
  const bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  bg.setAttribute("fill", "#ffffff");
  bg.setAttribute("x", 0);
  bg.setAttribute("y", 0);
  bg.setAttribute("width", width);
  bg.setAttribute("height", height);
  svg.appendChild(bg);

  // Draw grid lines
  const gridGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
  for (let i = 0; i <= 5; i++) {
    const y = margin.top + (chartHeight / 5) * i;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute(
      "d",
      `M ${margin.left} ${y} L ${width - margin.right} ${y}`
    );
    line.setAttribute("stroke", "#e6e6e6");
    line.setAttribute("stroke-width", "1");
    svg.appendChild(line);
  }

  // Draw vertical grid lines
  const barWidth = chartWidth / topSkills.length;
  for (let i = 0; i <= topSkills.length; i++) {
    const x = margin.left + barWidth * i;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute(
      "d",
      `M ${x} ${margin.top} L ${x} ${margin.top + chartHeight}`
    );
    line.setAttribute("stroke", "#e6e6e6");
    line.setAttribute("stroke-width", "1");
    svg.appendChild(line);
  }

  // Draw bars
  const barGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
  topSkills.forEach((skill, index) => {
    const x = margin.left + barWidth * index + barWidth * 0.1;
    const barHeight = skill.total * scale;
    const y = margin.top + chartHeight - barHeight;
    const actualBarWidth = barWidth * 0.8;

    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", x);
    rect.setAttribute("y", y);
    rect.setAttribute("width", actualBarWidth);
    rect.setAttribute("height", barHeight);
    rect.setAttribute("fill", "#6f58e9");
    rect.setAttribute("opacity", "1");
    svg.appendChild(rect);

    // Add value label on top of bar
    const valueText = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "text"
    );
    valueText.setAttribute("x", x + actualBarWidth / 2);
    valueText.setAttribute("y", y - 5);
    valueText.setAttribute("text-anchor", "middle");
    valueText.setAttribute("font-family", "Roboto");
    valueText.setAttribute("font-size", "12px");
    valueText.setAttribute("fill", "#333");
    valueText.textContent = Math.round(skill.total);
    svg.appendChild(valueText);
  });

  // Draw Y-axis labels
  for (let i = 0; i <= 5; i++) {
    const value = Math.round((maxValue / 5) * i);
    const y = margin.top + chartHeight - (chartHeight / 5) * i;
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", margin.left - 10);
    text.setAttribute("y", y + 4);
    text.setAttribute("text-anchor", "end");
    text.setAttribute("font-family", "Roboto");
    text.setAttribute("font-size", "11px");
    text.setAttribute("fill", "#666");
    text.textContent = value;
    svg.appendChild(text);
  }

  // Draw X-axis labels (skill names)
  topSkills.forEach((skill, index) => {
    const x = margin.left + barWidth * index + barWidth / 2;
    const y = margin.top + chartHeight + 25;
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", x);
    text.setAttribute("y", y);
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("font-family", "Roboto");
    text.setAttribute("font-size", "11px");
    text.setAttribute("fill", "#666");
    text.textContent = skill.name;
    svg.appendChild(text);
  });

  // Draw axes
  const axisLine = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path"
  );
  axisLine.setAttribute(
    "d",
    `M ${margin.left} ${margin.top} L ${margin.left} ${
      margin.top + chartHeight
    } L ${width - margin.right} ${margin.top + chartHeight}`
  );
  axisLine.setAttribute("stroke", "#333");
  axisLine.setAttribute("stroke-width", "2");
  axisLine.setAttribute("fill", "none");
  svg.appendChild(axisLine);

  container.innerHTML = "";
  container.appendChild(svg);
}
